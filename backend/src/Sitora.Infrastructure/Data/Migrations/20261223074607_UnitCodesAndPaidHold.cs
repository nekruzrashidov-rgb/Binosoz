using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class UnitCodesAndPaidHold : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "UnitCodePrefix",
                table: "Organizations",
                type: "character varying(4)",
                maxLength: 4,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Code",
                table: "Apartments",
                type: "character varying(32)",
                maxLength: 32,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "PaidHold",
                table: "Apartments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "IssuedUnitCodes",
                columns: table => new
                {
                    OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    ApartmentId = table.Column<Guid>(type: "uuid", nullable: false),
                    IssuedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IssuedUnitCodes", x => new { x.OrganizationId, x.Code });
                });

            migrationBuilder.CreateIndex(
                name: "IX_Apartments_Code",
                table: "Apartments",
                column: "Code");

            migrationBuilder.CreateIndex(
                name: "IX_IssuedUnitCodes_ApartmentId",
                table: "IssuedUnitCodes",
                column: "ApartmentId");
            // Префикс организаций — как UnitCodes.DefaultPrefix: буквы двух+ первых латинских слов названия, иначе две латинские
            // буквы короткого имени, иначе AP.
            migrationBuilder.Sql("""
                UPDATE "Organizations" o SET "UnitCodePrefix" = COALESCE(
                  (SELECT CASE WHEN count(*) >= 2 THEN upper(string_agg(left(x.w, 1), '' ORDER BY x.ord)) END
                     FROM (SELECT t.w, t.ord FROM unnest(string_to_array(o."Name", ' ')) WITH ORDINALITY AS t(w, ord)
                           WHERE t.w ~ '^[A-Za-z]' ORDER BY t.ord LIMIT 4) x),
                  CASE WHEN length(regexp_replace(o."Slug", '[^A-Za-z]', '', 'g')) >= 2
                       THEN upper(left(regexp_replace(o."Slug", '[^A-Za-z]', '', 'g'), 2)) END,
                  'AP');
                """);
            // Коды существующих квартир — как UnitCodes.Make: ПРЕФИКС-БЛОК-ЭТАЖ-МЕСТО, совпадения — суффикс -2, -3…
            migrationBuilder.Sql("""
                WITH base AS (
                  SELECT a."Id", b."OrganizationId" AS org,
                    o."UnitCodePrefix" || '-' || COALESCE(upper(b."BlockCode") || '-', '') ||
                    CASE WHEN f."Number" < 0 THEN 'P' || (-f."Number")::text
                         WHEN f."Number" < 10 THEN '0' || f."Number"::text ELSE f."Number"::text END || '-' ||
                    CASE WHEN a."PlanSlot" + 1 < 10 THEN '0' || (a."PlanSlot" + 1)::text ELSE (a."PlanSlot" + 1)::text END AS code
                  FROM "Apartments" a
                  JOIN "Floors" f ON f."Id" = a."FloorId"
                  JOIN "Buildings" b ON b."Id" = f."BuildingId"
                  JOIN "Organizations" o ON o."Id" = b."OrganizationId"),
                numbered AS (
                  SELECT "Id", org, code, row_number() OVER (PARTITION BY org, code ORDER BY "Id") AS rn FROM base)
                UPDATE "Apartments" a SET "Code" = CASE WHEN n.rn = 1 THEN n.code ELSE n.code || '-' || n.rn END
                FROM numbered n WHERE n."Id" = a."Id";

                INSERT INTO "IssuedUnitCodes" ("OrganizationId", "Code", "ApartmentId", "IssuedAt")
                SELECT b."OrganizationId", a."Code", a."Id", now()
                FROM "Apartments" a JOIN "Floors" f ON f."Id" = a."FloorId" JOIN "Buildings" b ON b."Id" = f."BuildingId";
                """);
            // Уже оплаченные брони (сделка не отменена, сумма платежей > 0) — закрыты.
            migrationBuilder.Sql("""
                UPDATE "Apartments" a SET "PaidHold" = true
                WHERE a."Status" IN ('Booked', 'Sold') AND EXISTS (
                  SELECT 1 FROM "Deals" d WHERE d."ApartmentId" = a."Id" AND d."Stage" <> 'Cancelled'
                    AND (SELECT COALESCE(SUM(p."AmountInDealCurrency"), 0) FROM "Payments" p WHERE p."DealId" = d."Id") > 0);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "IssuedUnitCodes");

            migrationBuilder.DropIndex(
                name: "IX_Apartments_Code",
                table: "Apartments");

            migrationBuilder.DropColumn(
                name: "UnitCodePrefix",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "Code",
                table: "Apartments");

            migrationBuilder.DropColumn(
                name: "PaidHold",
                table: "Apartments");
        }
    }
}
