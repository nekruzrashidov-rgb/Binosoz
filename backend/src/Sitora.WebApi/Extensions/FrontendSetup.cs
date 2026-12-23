namespace Sitora.WebApi.Extensions;

// Сайт (папка frontend/) отдаёт сам API: страницы, скрипты и стили с того же адреса, что и /api/v1.
public static class FrontendSetup
{
    private const string Html = "text/html; charset=utf-8";
    private static readonly string[] Pages = ["apartments", "about", "company", "gallery", "contact", "privacy", "register", "accept-invite", "login", "cabinet", "crm", "platform"];

    // В образе Docker сайт лежит в wwwroot рядом с приложением; при dotnet run и в тестах — папка frontend/ репозитория.
    // null — сайта нет, API работает без него.
    public static string? FindWebRoot()
    {
        var published = Path.Combine(AppContext.BaseDirectory, "wwwroot");
        if (File.Exists(Path.Combine(published, "index.html")))
            return published;

        for (var dir = new DirectoryInfo(Directory.GetCurrentDirectory()); dir is not null; dir = dir.Parent)
        {
            var frontend = Path.Combine(dir.FullName, "frontend");
            if (File.Exists(Path.Combine(frontend, "index.html")))
                return frontend;
        }
        return null;
    }

    public static bool HasFrontend(this WebApplication app) =>
        app.Environment.WebRootFileProvider.GetFileInfo("index.html").Exists;

    // Страницы без .html в адресе: /apartments, /about, /company, /gallery, /contact, /privacy, /register, /login, /cabinet, /crm, /platform. Скрипты и стили отдаёт UseStaticFiles.
    public static void MapSitoraFrontend(this WebApplication app)
    {
        app.MapGet("/", () => Results.File("index.html", Html)).ExcludeFromDescription();
        foreach (var page in Pages)
            app.MapGet("/" + page, () => Results.File(page + ".html", Html)).ExcludeFromDescription();
        // Страница тестового банка (MockPaymentGateway): /payment/mock-card?id=…&amount=…&currency=…&returnUrl=…
        // 3D-тур живёт внутри страниц сайта; /tour.html — запасной адрес, короткие и старые ссылки ведут на него.
        foreach (var tour in new[] { "/tour", "/tour.htm" })
            app.MapGet(tour, (HttpRequest request) => Results.Redirect("/tour.html" + request.QueryString)).ExcludeFromDescription();
        app.MapGet("/payment/mock-card", () => Results.File("payment.html", Html)).ExcludeFromDescription();
        // Проверка документа по QR: /verify/{код} — страница сама спрашивает API (/api/v1/public/documents/verify/{код}).
        app.MapGet("/verify/{code}", (string code) => Results.File("verify.html", Html)).ExcludeFromDescription();
        // /verify без кода — проверка квартиры по номеру.
        app.MapGet("/verify", () => Results.File("verify.html", Html)).ExcludeFromDescription();

        // Неизвестный адрес сайта — страница «не найдено» с кодом 404. Неизвестные адреса API отвечают как раньше (Problem Details).
        app.MapFallback(context =>
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            if (IsApiPath(context.Request.Path) || !HttpMethods.IsGet(context.Request.Method))
                return Task.CompletedTask;
            context.Response.ContentType = Html;
            return context.Response.SendFileAsync(app.Environment.WebRootFileProvider.GetFileInfo("404.html"));
        })
        // Только GET и HEAD: иначе запасной маршрут перехватывал бы DELETE на существующий адрес API, и вместо 405
        // «метод не поддерживается» был бы 404. Другие методы на неизвестный адрес по-прежнему получают 404.
        .WithMetadata(new HttpMethodMetadata([HttpMethods.Get, HttpMethods.Head]));
    }

    // Адреса API, а не сайта: им остаётся строгая политика безопасности без скриптов.
    public static bool IsApiPath(PathString path) =>
        path.StartsWithSegments("/api") || path.StartsWithSegments("/hubs") || path.StartsWithSegments("/health");
}
