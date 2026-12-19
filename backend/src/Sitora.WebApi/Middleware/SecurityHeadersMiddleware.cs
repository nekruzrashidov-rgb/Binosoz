using Sitora.WebApi.Extensions;

namespace Sitora.WebApi.Middleware;

// Базовые защитные заголовки для ответов API и страниц сайта.
public class SecurityHeadersMiddleware(RequestDelegate next)
{
    // Сайт: свои скрипты и стили, библиотеки с cdnjs (Three.js, SignalR), шрифты Google, запросы только к своему API
    // (и к fonts.googleapis.com: таблицу шрифтов браузер загружает заранее, rel=preload, — A-21).
    // Карта Google (Maps Embed API) — только iframe с www.google.com и только после клика посетителя.
    // Встроенных скриптов на страницах нет; встроенные стили нужны SVG-иконкам.
    private const string SitePolicy =
        "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; " +
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; " +
        "img-src 'self' data: blob: https:; connect-src 'self' https://fonts.googleapis.com; object-src 'none'; base-uri 'none'; " +
        "form-action 'self'; frame-src 'self' https://www.google.com; frame-ancestors 'none'";

    // 3D-тур (/tour.html) — единственная страница, которую можно вставить во фрейм, и только своему сайту: каталог показывает
    // его в блоке «3D-модель дома» (docs/DECISIONS.md, «Один 3D на сайте»). Действий с данными на этой странице нет.
    private static readonly string TourPolicy = SitePolicy.Replace("frame-ancestors 'none'", "frame-ancestors 'self'");

    private static bool IsTour(PathString path) =>
        path.Equals("/tour.html", StringComparison.OrdinalIgnoreCase) || path.Equals("/tour", StringComparison.OrdinalIgnoreCase);

    public Task InvokeAsync(HttpContext context)
    {
        var headers = context.Response.Headers;
        headers.XContentTypeOptions = "nosniff";
        headers["Referrer-Policy"] = "no-referrer";
        // Камера, микрофон, геолокация и Payment Request сайту не нужны: запрещаем их и встроенным страницам.
        headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()";

        var path = context.Request.Path;
        headers.XFrameOptions = IsTour(path) ? "SAMEORIGIN" : "DENY";
        // Swagger UI — HTML-страница со скриптами, строгая политика её сломает.
        if (FrontendSetup.IsApiPath(path))
            headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
        else if (!path.StartsWithSegments("/swagger"))
            headers.ContentSecurityPolicy = IsTour(path) ? TourPolicy : SitePolicy;

        return next(context);
    }
}
