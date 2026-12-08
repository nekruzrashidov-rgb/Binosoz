using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class CustomerHomeFromDeals : Migration
    {
        /// <inheritdoc />
        // Клиент без дома теперь «ничей» и виден всем сотрудникам продаж организации. Чтобы клиенты, у которых уже есть
        // сделка или бронь, не стали видны чужим домам, их дом берётся из первой сделки, иначе из последней брони.
        // Клиенты без сделок и броней (сами зарегистрировались) остаются без дома. Повторный запуск ничего не меняет.
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE "Customers" c SET "HomeBuildingId" = (
                    SELECT f."BuildingId" FROM "Deals" d
                    JOIN "Apartments" a ON a."Id" = d."ApartmentId"
                    JOIN "Floors" f ON f."Id" = a."FloorId"
                    WHERE d."CustomerId" = c."Id"
                    ORDER BY d."CreatedAt" LIMIT 1)
                WHERE c."HomeBuildingId" IS NULL
                  AND EXISTS (SELECT 1 FROM "Deals" d WHERE d."CustomerId" = c."Id");

                UPDATE "Customers" c SET "HomeBuildingId" = (
                    SELECT f."BuildingId" FROM "Bookings" b
                    JOIN "Apartments" a ON a."Id" = b."ApartmentId"
                    JOIN "Floors" f ON f."Id" = a."FloorId"
                    WHERE b."CustomerId" = c."Id"
                    ORDER BY b."CreatedAt" DESC LIMIT 1)
                WHERE c."HomeBuildingId" IS NULL
                  AND EXISTS (SELECT 1 FROM "Bookings" b WHERE b."CustomerId" = c."Id");
                """);
        }

        /// <inheritdoc />
        // Данные назад не возвращаются: дом из сделки верен и при прежнем правиле видимости.
        protected override void Down(MigrationBuilder migrationBuilder)
        {
        }
    }
}
