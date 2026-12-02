using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace Sitora.Infrastructure.Services;

// Тестовый банк (MockPaymentGateway): в Development всегда, в других окружениях — только с флагом Payments__MockEnabled=true (показ жюри).
public static class TestBank
{
    public static bool IsEnabled(IHostEnvironment environment, IConfiguration configuration) =>
        environment.IsDevelopment() || configuration.GetValue("Payments:MockEnabled", false);
}
