using System.Security.Claims;

namespace Sitora.Domain.Interfaces;

// Кто «текущий пользователь» вне обычного запроса: вызов хаба SignalR, одобренное владельцем действие сотрудника
// (выполняется от имени сотрудника) и фоновая сводка владельцу (от имени владельца). Principal = null — как обычно.
public interface IPrincipalOverride
{
    ClaimsPrincipal? Principal { get; set; }
    string? IpAddress { get; set; }
}
