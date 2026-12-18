using System.Reflection;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Sitora.Domain.DTOs.Control;
using Sitora.Domain.Entities;
using Sitora.Domain.Enums;
using Sitora.Domain.Exceptions;
using Sitora.Domain.Interfaces;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Control;

// Решение владельца по запросу. «Да» — сохранённое действие выполняется от имени сотрудника (его права на момент запроса,
// проверки сервисов — как при обычном вызове, AuditLog — его), в отдельной области DI; «Нет» — ничего не меняется.
// Если применить не удалось (квартира уже продана и т. п.) — запрос «Не применено» с текстом ошибки.
public sealed class ApprovalExecutor(ControlService control, Sitora.Infrastructure.Data.AppDbContext users, IServiceScopeFactory scopes, ICurrentUser currentUser, IOptions<JsonOptions> json,
    ILogger<ApprovalExecutor> logger)
{
    public const string RequesterInactive = "Сотрудник, отправивший запрос, отключён — действие не применено";

    public async Task<ApprovalResponse> DecideAsync(Guid id, bool approve, string? note, CancellationToken ct)
    {
        var request = await control.PendingAsync(id, ct);
        var decider = currentUser.UserId ?? Guid.Empty;
        if (!approve)
        {
            await control.DecideAsync(request, ApprovalStatus.Rejected, note, decider, ct);
            return await OneAsync(id, ct);
        }
        try
        {
            await ReplayAsync(request, ct);
            await control.DecideAsync(request, ApprovalStatus.Approved, note, decider, ct);
        }
        catch (DomainException e)
        {
            await control.DecideAsync(request, ApprovalStatus.Failed, e.Message, decider, ct);
        }
        return await OneAsync(id, ct);
    }

    private async Task<ApprovalResponse> OneAsync(Guid id, CancellationToken ct) =>
        (await control.ListApprovalsAsync(null, ct)).Single(a => a.Id == id);

    private async Task ReplayAsync(ApprovalRequest request, CancellationToken ct)
    {
        var dot = request.Action.LastIndexOf('.');
        var type = typeof(ApprovalExecutor).Assembly.GetType(request.Action[..dot])
                   ?? throw new BusinessRuleException("Действие больше не поддерживается");
        var method = type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                         .SingleOrDefault(m => m.Name == request.Action[(dot + 1)..] && m.GetCustomAttribute<CriticalAttribute>() is not null)
                     ?? throw new BusinessRuleException("Действие больше не поддерживается");
        var options = json.Value.JsonSerializerOptions;
        var stored = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(request.Arguments, options) ?? [];
        var args = method.GetParameters().Select(p => p.ParameterType == typeof(CancellationToken) ? ct
            : stored.TryGetValue(p.Name!, out var el) ? el.Deserialize(p.ParameterType, options)
            : p.HasDefaultValue ? p.DefaultValue : null).ToArray();
        var principal = JsonSerializer.Deserialize<StoredPrincipal>(request.Claims)!.ToPrincipal();
        // Права — на момент запроса, но автор должен оставаться активным сотрудником этой же организации: отключённый или
        // переведённый в другую организацию сотрудник своё действие уже не выполнит.
        if (!await users.Users.IgnoreQueryFilters().AnyAsync(u => u.Id == request.RequestedById && u.IsActive && u.OrganizationId == request.OrganizationId, ct))
            throw new ForbiddenException(RequesterInactive);

        await using var scope = scopes.CreateAsyncScope();
        var who = scope.ServiceProvider.GetRequiredService<IPrincipalOverride>();
        who.Principal = principal;
        who.IpAddress = request.RequestedIp;
        var controller = (ControllerBase)ActivatorUtilities.CreateInstance(scope.ServiceProvider, type);
        controller.ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext { RequestServices = scope.ServiceProvider, User = principal } };
        try
        {
            if (method.Invoke(controller, args) is Task task)
                await task;
        }
        catch (TargetInvocationException e) when (e.InnerException is not null)
        {
            System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(e.InnerException).Throw();
        }
        logger.LogInformation("Одобренное действие {Action} выполнено ({Id})", request.Action, request.Id);
    }
}
