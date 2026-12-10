using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class OfficialDocuments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DocAcceptanceDays",
                table: "Organizations",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DocBookingHours",
                table: "Organizations",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DocDefaultLang",
                table: "Organizations",
                type: "character varying(2)",
                maxLength: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DocPenaltyCapPct",
                table: "Organizations",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DocPenaltyDailyPct",
                table: "Organizations",
                type: "numeric(6,3)",
                precision: 6,
                scale: 3,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DocRefundDays",
                table: "Organizations",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "DocTerminationRetentionPct",
                table: "Organizations",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RequisitesDirectorPosition",
                table: "Organizations",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RequisitesRym",
                table: "Organizations",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "DealId",
                table: "Documents",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddColumn<Guid>(
                name: "BookingId",
                table: "Documents",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "BuildingId",
                table: "Documents",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "DocumentDate",
                table: "Documents",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Lang",
                table: "Documents",
                type: "character varying(2)",
                maxLength: 2,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "OrganizationId",
                table: "Documents",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<string>(
                name: "SeriesKey",
                table: "Documents",
                type: "character varying(80)",
                maxLength: 80,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "Documents",
                type: "character varying(16)",
                maxLength: 16,
                nullable: false,
                defaultValue: "Valid");

            migrationBuilder.AddColumn<string>(
                name: "TriggerKey",
                table: "Documents",
                type: "character varying(80)",
                maxLength: 80,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "VerifyCode",
                table: "Documents",
                type: "character varying(24)",
                maxLength: 24,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IdentityEncrypted",
                table: "Customers",
                type: "character varying(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "IdentityUpdatedAt",
                table: "Customers",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "CommissionedOn",
                table: "Buildings",
                type: "date",
                nullable: true);

            // Документы до этой миграции — только документы сделок: организация и дом — из сделки (фильтр доступа и /verify
            // теперь по ним). Договоры из шаблонов — серия «сделка × вид», прежние версии — «заменён».
            migrationBuilder.Sql("""
                UPDATE "Documents" d SET "OrganizationId" = b."OrganizationId", "BuildingId" = b."Id"
                FROM "Deals" de
                JOIN "Apartments" a ON a."Id" = de."ApartmentId"
                JOIN "Floors" f ON f."Id" = a."FloorId"
                JOIN "Buildings" b ON b."Id" = f."BuildingId"
                WHERE de."Id" = d."DealId";

                UPDATE "Documents" SET "SeriesKey" = 'contract:' || replace("DealId"::text, '-', '') || ':' || "ContractKind"
                WHERE "ContractKind" IS NOT NULL AND "DealId" IS NOT NULL;

                UPDATE "Documents" d SET "Status" = 'Replaced'
                WHERE d."SeriesKey" IS NOT NULL
                  AND EXISTS (SELECT 1 FROM "Documents" o WHERE o."SeriesKey" = d."SeriesKey" AND o."Version" > d."Version");
                """);

            migrationBuilder.CreateIndex(
                name: "IX_Documents_BookingId",
                table: "Documents",
                column: "BookingId",
                filter: "\"BookingId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Documents_BuildingId",
                table: "Documents",
                column: "BuildingId");

            migrationBuilder.CreateIndex(
                name: "IX_Documents_OrganizationId_SeriesKey",
                table: "Documents",
                columns: new[] { "OrganizationId", "SeriesKey" },
                filter: "\"SeriesKey\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Documents_OrganizationId_TriggerKey",
                table: "Documents",
                columns: new[] { "OrganizationId", "TriggerKey" },
                unique: true,
                filter: "\"TriggerKey\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Documents_VerifyCode",
                table: "Documents",
                column: "VerifyCode",
                unique: true,
                filter: "\"VerifyCode\" IS NOT NULL");

            migrationBuilder.AddForeignKey(
                name: "FK_Documents_Bookings_BookingId",
                table: "Documents",
                column: "BookingId",
                principalTable: "Bookings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Documents_Buildings_BuildingId",
                table: "Documents",
                column: "BuildingId",
                principalTable: "Buildings",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Documents_Organizations_OrganizationId",
                table: "Documents",
                column: "OrganizationId",
                principalTable: "Organizations",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Documents_Bookings_BookingId",
                table: "Documents");

            migrationBuilder.DropForeignKey(
                name: "FK_Documents_Buildings_BuildingId",
                table: "Documents");

            migrationBuilder.DropForeignKey(
                name: "FK_Documents_Organizations_OrganizationId",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_BookingId",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_BuildingId",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_OrganizationId_SeriesKey",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_OrganizationId_TriggerKey",
                table: "Documents");

            migrationBuilder.DropIndex(
                name: "IX_Documents_VerifyCode",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "DocAcceptanceDays",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "DocBookingHours",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "DocDefaultLang",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "DocPenaltyCapPct",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "DocPenaltyDailyPct",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "DocRefundDays",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "DocTerminationRetentionPct",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "RequisitesDirectorPosition",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "RequisitesRym",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "BookingId",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "BuildingId",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "DocumentDate",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "Lang",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "OrganizationId",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "SeriesKey",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "TriggerKey",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "VerifyCode",
                table: "Documents");

            migrationBuilder.DropColumn(
                name: "IdentityEncrypted",
                table: "Customers");

            migrationBuilder.DropColumn(
                name: "IdentityUpdatedAt",
                table: "Customers");

            migrationBuilder.DropColumn(
                name: "CommissionedOn",
                table: "Buildings");

            migrationBuilder.AlterColumn<Guid>(
                name: "DealId",
                table: "Documents",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);
        }
    }
}
