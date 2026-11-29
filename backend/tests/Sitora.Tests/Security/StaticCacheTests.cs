using System.Diagnostics;
using System.Text.Json;

namespace Sitora.Tests.Security;

// Аудит 29.11: sitemap сайта ЖК — без /register (страница платформы); кэш статики на Vercel — на год только для ссылок
// с версией сборки (?v=<коммит>), остальное (страницы, файлы без версии) проверяется при каждом визите, как раньше.
public class StaticCacheTests
{
    private static string Frontend(params string[] parts)
    {
        for (var dir = new DirectoryInfo(AppContext.BaseDirectory); dir is not null; dir = dir.Parent)
        {
            var path = Path.Combine([dir.FullName, "frontend", .. parts]);
            if (File.Exists(path))
                return path;
        }
        throw new FileNotFoundException("frontend/" + string.Join('/', parts) + " не найден");
    }

    [Fact]
    public void Sitemap_HasTheComplexPages_NotThePlatformRegister()
    {
        var xml = File.ReadAllText(Frontend("sitemap.xml"));
        Assert.DoesNotContain("/register", xml);
        foreach (var page in new[] { "/</loc>", "/apartments</loc>", "/about</loc>", "/gallery</loc>", "/contact</loc>", "/privacy</loc>" })
            Assert.Contains(page, xml);
    }

    [Fact]
    public void Vercel_ImmutableOnlyForVersionedLinks_ToJsCssImg()
    {
        using var doc = JsonDocument.Parse(File.ReadAllText(Frontend("vercel.json")));
        var rules = doc.RootElement.GetProperty("headers").EnumerateArray()
            .Where(r => r.GetProperty("headers").EnumerateArray().Any(h => h.GetProperty("key").GetString() == "Cache-Control"))
            .ToList();

        var rule = Assert.Single(rules);
        Assert.Equal("/:dir(js|css|img)/:path*", rule.GetProperty("source").GetString());
        var has = Assert.Single(rule.GetProperty("has").EnumerateArray());
        Assert.Equal("query", has.GetProperty("type").GetString());
        Assert.Equal("v", has.GetProperty("key").GetString());
        Assert.Equal("public, max-age=31536000, immutable",
            rule.GetProperty("headers").EnumerateArray().Single(h => h.GetProperty("key").GetString() == "Cache-Control").GetProperty("value").GetString());
    }

    // build-version.sh на Vercel: ссылки страниц на /js и /css получают ?v=<коммит>; offline.html и картинки — без версии.
    [Fact]
    public void BuildScript_VersionsJsAndCssLinks_NotOfflinePage()
    {
        var sh = FindSh();
        if (sh is null)
            return; // нет sh (Windows без Git): проверка идёт в CI (Linux)
        var dir = Directory.CreateTempSubdirectory("buildver").FullName;
        try
        {
            var src = Path.GetDirectoryName(Frontend("index.html"))!;
            foreach (var f in new[] { "index.html", "offline.html", "crm.html", "build-version.sh", "version.txt" })
                File.Copy(Path.Combine(src, f), Path.Combine(dir, f));
            var psi = new ProcessStartInfo(sh, "build-version.sh") { WorkingDirectory = dir, RedirectStandardError = true };
            psi.Environment["VERCEL_GIT_COMMIT_SHA"] = "abcdef1234567";
            using (var p = Process.Start(psi)!)
            {
                p.WaitForExit(30_000);
                Assert.True(p.ExitCode == 0, p.StandardError.ReadToEnd());
            }

            Assert.Equal("abcdef1", File.ReadAllText(Path.Combine(dir, "version.txt")).Trim());
            var index = File.ReadAllText(Path.Combine(dir, "index.html"));
            Assert.Contains("<link rel=\"stylesheet\" href=\"/css/styles.css?v=abcdef1\">", index);
            Assert.Contains("<script src=\"/js/routing-va-navigatsiya.js?v=abcdef1\" defer></script>", index);
            Assert.DoesNotMatch(@"/img/[^""]*\?v=", index);
            Assert.DoesNotMatch(@"src=""/js/[^""?]+""", File.ReadAllText(Path.Combine(dir, "crm.html")));
            Assert.Equal(File.ReadAllText(Path.Combine(src, "offline.html")), File.ReadAllText(Path.Combine(dir, "offline.html")));
        }
        finally { Directory.Delete(dir, true); }
    }

    // sh: Linux — /bin/sh; Windows — из PATH или рядом с git.exe (Git for Windows: <git>\cmd\git.exe → <git>\usr\bin\sh.exe).
    private static string? FindSh()
    {
        if (File.Exists("/bin/sh"))
            return "/bin/sh";
        foreach (var d in (Environment.GetEnvironmentVariable("PATH") ?? "").Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
        {
            if (File.Exists(Path.Combine(d, "sh.exe")))
                return Path.Combine(d, "sh.exe");
            var gitSh = Path.GetFullPath(Path.Combine(d, "..", "usr", "bin", "sh.exe"));
            if (File.Exists(Path.Combine(d, "git.exe")) && File.Exists(gitSh))
                return gitSh;
        }
        return null;
    }
}
