using System.Net;
using Sitora.Tests.Infrastructure;

namespace Sitora.Tests.Security;

// Сайт из папки frontend/ отдаёт сам API: страницы без .html в адресе, скрипты и стили.
public class FrontendTests(SitoraApiFactory factory) : IClassFixture<SitoraApiFactory>
{
    [Theory]
    [InlineData("/", "home")]
    [InlineData("/apartments", "apartments")]
    [InlineData("/about", "about")]
    [InlineData("/company", "company")]
    [InlineData("/gallery", "gallery")]
    [InlineData("/contact", "contact")]
    [InlineData("/register", "register")]
    [InlineData("/accept-invite", "accept-invite")]
    [InlineData("/login", "login")]
    [InlineData("/cabinet", "cabinet")]
    [InlineData("/crm", "crm")]
    [InlineData("/platform", "platform")]
    public async Task Page_IsServed_WithSitePolicy(string path, string page)
    {
        var response = await factory.CreateClient().GetAsync(path);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("text/html", response.Content.Headers.ContentType?.MediaType);
        var html = await response.Content.ReadAsStringAsync();
        Assert.Contains($"data-page=\"{page}\"", html);
        // CSP script-src 'self' блокирует встроенный код: каждый <script> — только с src.
        Assert.DoesNotMatch(@"<script(?![^>]*\ssrc=)[^>]*>", html);
        var policy = response.Headers.GetValues("Content-Security-Policy").Single();
        Assert.Contains("script-src 'self' https://cdnjs.cloudflare.com;", policy);
        Assert.Contains("connect-src 'self' https://fonts.googleapis.com;", policy);
        // Карта Google: открыт только iframe www.google.com (тот же список в frontend/vercel.json).
        // 'self' — 3D-тур в каталоге (/tour.html?embed=1).
        Assert.Contains("frame-src 'self' https://www.google.com;", policy);
    }

    // Модели 3D-тура: у ASP.NET Core нет типа для .glb, без него файл — 404 (люди и машины пропали бы только на проде).
    [Theory]
    [InlineData("/img/rich/models/man1.glb", "model/gltf-binary")]
    [InlineData("/img/rich/models/car-sonata-low.glb", "model/gltf-binary")]
    [InlineData("/img/rich/models/people.json", "application/json")]
    public async Task TourModels_AreServed(string path, string type)
    {
        var response = await factory.CreateClient().GetAsync(path);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(type, response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task StaticFiles_AreCompressed_ApiJson_IsNot()
    {
        var client = factory.CreateClient();
        foreach (var path in new[] { "/css/styles.css", "/js/routing-va-navigatsiya.js" })
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, path);
            request.Headers.AcceptEncoding.ParseAdd("gzip");
            var response = await client.SendAsync(request);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.Contains("gzip", response.Content.Headers.ContentEncoding);
        }
        // JSON of the API is never compressed (no BREACH-style leaks of data behind a login).
        using var api = new HttpRequestMessage(HttpMethod.Get, "/api/v1/buildings?organization=nekruz");
        api.Headers.AcceptEncoding.ParseAdd("gzip");
        var json = await client.SendAsync(api);
        Assert.Equal(HttpStatusCode.OK, json.StatusCode);
        Assert.Empty(json.Content.Headers.ContentEncoding);
    }

    [Theory]
    [InlineData("/js/routing-va-navigatsiya.js")]
    [InlineData("/css/styles.css")]
    [InlineData("/favicon.svg")]
    [InlineData("/sw.js")]
    [InlineData("/js/pwa-sabt.js")]
    [InlineData("/offline.html")]
    [InlineData("/robots.txt")]
    [InlineData("/sitemap.xml")]
    [InlineData("/js/i18n/ru.js")]
    [InlineData("/js/i18n/tg.js")]
    [InlineData("/js/i18n/en.js")]
    [InlineData("/js/tanzimot-api-url.js")]
    public async Task Asset_IsServed(string path)
    {
        var response = await factory.CreateClient().GetAsync(path);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // PWA: манифест отдаётся как JSON, страницы ссылаются на него и регистрируют Service Worker своим скриптом (без inline).
    [Fact]
    public async Task Pwa_ManifestServed_AndLinkedFromPages()
    {
        var client = factory.CreateClient();
        var manifest = await client.GetAsync("/manifest.json");
        Assert.Equal(HttpStatusCode.OK, manifest.StatusCode);
        Assert.Equal("application/json", manifest.Content.Headers.ContentType?.MediaType);
        Assert.Contains("\"start_url\": \"/\"", await manifest.Content.ReadAsStringAsync());

        var page = await (await client.GetAsync("/crm")).Content.ReadAsStringAsync();
        Assert.Contains("<link rel=\"manifest\" href=\"/manifest.json\">", page);
        Assert.Contains("<script src=\"/js/pwa-sabt.js\" defer></script>", page);
        // Every script of the page is deferred: nothing blocks the first paint.
        Assert.DoesNotMatch(@"<script src=""[^""]+""></script>", page);
    }

    [Fact]
    public async Task UnknownSitePath_IsNotFoundPage()
    {
        var response = await factory.CreateClient().GetAsync("/no-such-page");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("text/html", response.Content.Headers.ContentType?.MediaType);
        Assert.Contains("data-page=\"notfound\"", await response.Content.ReadAsStringAsync());
        Assert.Contains("script-src 'self' https://cdnjs.cloudflare.com;", response.Headers.GetValues("Content-Security-Policy").Single());
    }

    // 3D-тур — единственная страница, которую можно вставить во фрейм, и только своему сайту; на Vercel — то же самое.
    [Theory]
    [InlineData("/tour.html")]
    [InlineData("/tour.html?embed=1")]
    public async Task Tour_CanBeFramed_OnlyByTheSiteItself(string path)
    {
        var tour = await factory.CreateClient().GetAsync(path);
        Assert.Equal(HttpStatusCode.OK, tour.StatusCode);
        Assert.Equal("SAMEORIGIN", tour.Headers.GetValues("X-Frame-Options").Single());
        var policy = tour.Headers.GetValues("Content-Security-Policy").Single();
        Assert.Contains("frame-ancestors 'self'", policy);
        Assert.Contains("script-src 'self' https://cdnjs.cloudflare.com;", policy);
    }

    [Theory]
    [InlineData("/tour")]
    [InlineData("/tour.htm")]
    public async Task ShortTourAddresses_LeadToTheTour_WithTheApartment(string path)
    {
        var client = factory.CreateClient(new() { AllowAutoRedirect = false });
        var response = await client.GetAsync(path + "?building=b1&floor=9");
        Assert.Equal(HttpStatusCode.Redirect, response.StatusCode);
        Assert.Equal("/tour.html?building=b1&floor=9", response.Headers.Location?.OriginalString);
    }

    // Страницы сайта нельзя встроить никуда; отдельной 3D-модели в песочнице (nekruz3d.html, Babylon.js) больше нет.
    [Fact]
    public async Task SitePages_CannotBeFramed_AndOld3dModelIsGone()
    {
        var client = factory.CreateClient();
        var site = await client.GetAsync("/apartments");
        Assert.Equal("DENY", site.Headers.GetValues("X-Frame-Options").Single());
        Assert.Contains("frame-ancestors 'none'", site.Headers.GetValues("Content-Security-Policy").Single());

        var model = await client.GetAsync("/nekruz3d.html");
        Assert.Equal(HttpStatusCode.NotFound, model.StatusCode);
    }

    [Fact]
    public async Task UnknownApiPath_IsNotFound_NotSitePage()
    {
        var response = await factory.CreateClient().GetAsync("/api/v1/no-such-thing");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotEqual("text/html", response.Content.Headers.ContentType?.MediaType);
        Assert.Contains("default-src 'none'", response.Headers.GetValues("Content-Security-Policy").Single());
    }
}
