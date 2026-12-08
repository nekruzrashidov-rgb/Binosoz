using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class ContractDduPractice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Срок возврата в днях заменён «месяцами после продажи квартиры новому покупателю» — значения не переносятся
            // (другой смысл); «месяцы просрочки для одностороннего расторжения» — новое условие.
            migrationBuilder.DropColumn(
                name: "DocRefundDays",
                table: "Organizations");

            migrationBuilder.AddColumn<int>(
                name: "DocUnilateralOverdueMonths",
                table: "Organizations",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DocRefundMonthsAfterResale",
                table: "Organizations",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Explication",
                table: "Layouts",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<List<string>>(
                name: "Handover",
                table: "Buildings",
                type: "text[]",
                nullable: false,
                defaultValueSql: "'{}'::text[]");

            migrationBuilder.AddColumn<string>(
                name: "ObjectDescriptionRu",
                table: "Buildings",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ObjectDescriptionTg",
                table: "Buildings",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "PermitDate",
                table: "Buildings",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PermitIssuer",
                table: "Buildings",
                type: "character varying(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PermitNumber",
                table: "Buildings",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DocRefundMonthsAfterResale",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "Explication",
                table: "Layouts");

            migrationBuilder.DropColumn(
                name: "Handover",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "ObjectDescriptionRu",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "ObjectDescriptionTg",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "PermitDate",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "PermitIssuer",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "PermitNumber",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "DocUnilateralOverdueMonths",
                table: "Organizations");

            migrationBuilder.AddColumn<int>(
                name: "DocRefundDays",
                table: "Organizations",
                type: "integer",
                nullable: true);
        }
    }
}
