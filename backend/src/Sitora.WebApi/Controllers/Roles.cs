using Sitora.Domain.Enums;

namespace Sitora.WebApi.Controllers;

// Наборы ролей для [Authorize(Roles = ...)]. Роль открывает раздел, а какие именно данные видны —
// решают фильтры организации и домов в AppDbContext (сотрудник видит только своё).
public static class Roles
{
    public const string SuperAdmin = RoleNames.SuperAdmin;
    public const string Customer = RoleNames.Customer;
    public const string Owner = RoleNames.Owner;

    // 3D-помощник нового дома: контент, владелец, админ объекта (без создателя платформы).
    public const string Assistant3d = RoleNames.Content + "," + RoleNames.Owner + "," + RoleNames.ObjectAdmin;

    // Рабочие (усто) и их явка: владелец и админ объекта (без создателя платформы и остальных ролей).
    public const string Workforce = RoleNames.Owner + "," + RoleNames.ObjectAdmin;

    // Стройматериалы: пишут контент, владелец и админ объекта; итоги по этажу и дому — владелец, админ объекта, бухгалтер;
    // список по квартире — все они и покупатель этой квартиры (без цены). Менеджеру и создателю платформы раздел закрыт.
    public const string MaterialEditors = RoleNames.Content + "," + Workforce;

    // CRM «Ремонт»: заказы на ремонт по выбору покупателя — владелец, руководитель дома, контент (KLASS_REMONT_RAQAM PR В).
    public const string RenovationCrew = MaterialEditors;
    public const string MaterialReports = RoleNames.Accountant + "," + Workforce;
    public const string MaterialViewers = Customer + "," + RoleNames.Content + "," + MaterialReports;

    // Кошельки покупателей (маска и баланс): бухгалтер, владелец, админ объекта. Менеджеру и остальным раздел закрыт.
    public const string WalletViewers = RoleNames.Accountant + "," + Workforce;

    // Руководители: создатель платформы, владелец (вся организация), админ объекта (один дом).
    public const string Leaders = RoleNames.SuperAdmin + "," + RoleNames.Owner + "," + RoleNames.ObjectAdmin;

    // Создают дома и смотрят журнал всей организации.
    public const string OrganizationLeaders = RoleNames.SuperAdmin + "," + RoleNames.Owner;

    // Снимают блок, который сам не снимается (бронь сотрудника, сделка, договор, платёж), и меняют квартиру в сделке.
    public const string HoldReleasers = RoleNames.Owner + "," + RoleNames.ObjectAdmin;

    public const string CatalogEditors = RoleNames.Content + "," + Leaders;
    public const string Sales = RoleNames.Manager + "," + Leaders;
    public const string Accounting = RoleNames.Accountant + "," + Leaders;
    public const string DealStaff = RoleNames.Manager + "," + RoleNames.Accountant + "," + Leaders;

    // Владелец сделки или сотрудник; что сделка своя, проверяет сервис (чужая — 404).
    public const string DealViewers = RoleNames.Customer + "," + DealStaff;

    // Любой сотрудник (все роли, кроме покупателя): вход по паролю и настройка 2FA.
    public const string AllStaff = RoleNames.Content + "," + DealStaff;
}
