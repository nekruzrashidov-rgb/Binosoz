using Sitora.Domain.DTOs.Reviews;
using Sitora.Domain.Enums;

namespace Sitora.Domain.DTOs.Sales;

// Первый экран личного кабинета: есть ли у покупателя сделки, кому звонить и короткая сводка по каждой квартире.
public record CabinetOverviewResponse(
    bool HasDeals,
    string CustomerName,
    CabinetContactsResponse Contacts,
    IReadOnlyList<CabinetDealResponse> Deals,
    // Действующие брони покупателя без сделки (бронь с сайта под своим входом): квартира, цена, до какого времени.
    IReadOnlyList<CabinetBookingResponse>? Bookings = null,
    // Опубликованные дома застройщика покупателя — «Ход стройки» до покупки.
    IReadOnlyList<CabinetBuildingResponse>? Buildings = null);

public record CabinetBookingResponse(
    Guid BookingId,
    Guid ApartmentId,
    Guid BuildingId,
    string BuildingName,
    string? BlockCode,
    ApartmentKind ApartmentKind,
    int ApartmentNumber,
    int Floor,
    int Rooms,
    decimal Area,
    decimal Price,
    Currency Currency,
    DateTime ExpiresAt);

public record CabinetBuildingResponse(Guid Id, string Name, string? BlockCode);

// «Написать менеджеру» без сделки: заявка с источником «Кабинет» (имя и телефон — из карточки покупателя).
public record CabinetRequestCreate(string Text);

public record CabinetRequestResponse(Guid Id, string Text, LeadStatus Status, DateTime CreatedAt);

// Контакты застройщика из настроек организации покупателя; не заданы — null (сайт покажет свои).
public record CabinetContactsResponse(string? OrganizationName, string? Phone, string? Email, string? Telegram, string? Address);

// Сделка для кабинета: квартира, деньги в валюте договора (оплачено — за вычетом сторно), менеджер и свой отзыв о доме.
public record CabinetDealResponse(
    Guid DealId,
    Guid BuildingId,
    string BuildingName,
    int ApartmentNumber,
    int Floor,
    int Rooms,
    decimal Area,
    DealStage Stage,
    decimal FinalPrice,
    Currency Currency,
    decimal Paid,
    decimal Remaining,
    int PaidPercent,
    string? ManagerName,
    DateTime CreatedAt,
    ReviewResponse? MyReview,
    // Блок ЖК и вид помещения — номер для людей «Блок A, кв. 45» (UnitNames); у дома без блока BlockCode = null.
    string? BlockCode = null,
    ApartmentKind ApartmentKind = ApartmentKind.Residential,
    // Квартира сделки — для вкладки «Материалы».
    Guid ApartmentId = default,
    // Дом введён в эксплуатацию (дата) и выбранное покупателем время приёмки (UTC) — «Выберите время приёмки».
    DateOnly? CommissionedOn = null,
    DateTime? AcceptanceAt = null,
    // Постоянный код квартиры («RT-A-12-05»).
    string? ApartmentCode = null);
