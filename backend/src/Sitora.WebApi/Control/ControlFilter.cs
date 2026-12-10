using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Options;
using Sitora.Domain.DTOs.Control;
using Sitora.Domain.Enums;
using Sitora.Infrastructure.Services;

namespace Sitora.WebApi.Control;

// Метод API — критичное действие этого вида (контроль владельца).
[AttributeUsage(AttributeTargets.Method)]
public sealed class CriticalAttribute(ControlKind kind) : Attribute
{
    public ControlKind Kind { get; } = kind;
}

// Критичное действие сотрудника: если в настройках оно требует одобрения — не выполняется, а сохраняется как запрос
// (ответ 202 approval_required) и уходит владельцу; иначе выполняется, и после успеха владелец получает уведомление.
// Фильтр идёт после проверки модели и валидаторов (Order): невалидный запрос не доходит до владельца.
public sealed class ControlFilter(ControlService control, IOptions<JsonOptions> json) : IAsyncActionFilter, IOrderedFilter
{
    public const string ApprovalMessage = "Действие отправлено владельцу на одобрение";
    public const string ApprovalCode = "approval_required";
    public const string FileNeedsOwner = "Пока изменение цен требует одобрения, импорт из Excel делает владелец";

    public int Order => 1000;

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var critical = context.ActionDescriptor.EndpointMetadata.OfType<CriticalAttribute>().FirstOrDefault();
        if (critical is null || context.ActionDescriptor is not ControllerActionDescriptor action)
        {
            await next();
            return;
        }
        var ct = context.HttpContext.RequestAborted;
        var args = context.ActionArguments.Where(a => a.Value is not CancellationToken).ToDictionary(a => a.Key, a => a.Value);
        var check = await control.EvaluateAsync(critical.Kind, args, ct);
        if (!check.Critical)
        {
            await next();
            return;
        }

        if (await control.RequiresApprovalAsync(critical.Kind, ct))
        {
            // Файл (импорт Excel) не сохраняется для повтора: пока действие ждёт одобрения, его делает только владелец.
            if (args.Values.Any(v => v is IFormFile))
                throw new Sitora.Domain.Exceptions.BusinessRuleException(FileNeedsOwner);
            var options = json.Value.JsonSerializerOptions;
            var arguments = JsonSerializer.Serialize(args.Where(a => a.Value is not null && a.Value is not IFormFile)
                .ToDictionary(a => a.Key, a => JsonSerializer.SerializeToElement(a.Value, a.Value!.GetType(), options)), options);
            var identity = context.HttpContext.User.Identity as ClaimsIdentity;
            var claims = JsonSerializer.Serialize(new StoredPrincipal(identity?.AuthenticationType ?? "Approval", identity?.NameClaimType ?? ClaimTypes.Name,
                identity?.RoleClaimType ?? ClaimTypes.Role, context.HttpContext.User.Claims.Select(c => new StoredClaim(c.Type, c.Value)).ToList()));
            var request = await control.CreateApprovalAsync(critical.Kind, check, action.ControllerTypeInfo.FullName + "." + action.MethodInfo.Name, arguments, claims, ct);
            context.Result = new ObjectResult(new ApprovalPendingResponse(request.Id, critical.Kind, request.Summary, ApprovalCode, ApprovalMessage)) { StatusCode = StatusCodes.Status202Accepted };
            return;
        }

        var done = await next();
        var status = done.Result switch { IStatusCodeActionResult s => s.StatusCode ?? 200, _ => 200 };
        if (done.Exception is null && status < 400)
            await control.NotifyCriticalAsync(critical.Kind, check, ct);
    }
}

public sealed record StoredClaim(string Type, string Value);
public sealed record StoredPrincipal(string AuthenticationType, string NameType, string RoleType, List<StoredClaim> Claims)
{
    public ClaimsPrincipal ToPrincipal() =>
        new(new ClaimsIdentity(Claims.Select(c => new Claim(c.Type, c.Value)), AuthenticationType, NameType, RoleType));
}
