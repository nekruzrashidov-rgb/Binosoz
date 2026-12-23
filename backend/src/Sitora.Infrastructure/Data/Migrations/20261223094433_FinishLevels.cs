using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class FinishLevels : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "FinishLevelId",
                table: "Deals",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FinishName",
                table: "Deals",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "FinishPrice",
                table: "Deals",
                type: "numeric(18,2)",
                precision: 18,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.CreateTable(
                name: "FinishLevels",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    BuildingId = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    NameRu = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    NameTg = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    NameEn = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    IncludesRu = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    IncludesTg = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    IncludesEn = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    Pricing = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    Price = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    ReadyMonths = table.Column<int>(type: "integer", nullable: true),
                    Visual = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    ImageFileKey = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    ImageContentType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    ImageVersion = table.Column<long>(type: "bigint", nullable: true),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FinishLevels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_FinishLevels_Buildings_BuildingId",
                        column: x => x.BuildingId,
                        principalTable: "Buildings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Deals_FinishLevelId",
                table: "Deals",
                column: "FinishLevelId");

            migrationBuilder.CreateIndex(
                name: "IX_FinishLevels_BuildingId_Code",
                table: "FinishLevels",
                columns: new[] { "BuildingId", "Code" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Deals_FinishLevels_FinishLevelId",
                table: "Deals",
                column: "FinishLevelId",
                principalTable: "FinishLevels",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Deals_FinishLevels_FinishLevelId",
                table: "Deals");

            migrationBuilder.DropTable(
                name: "FinishLevels");

            migrationBuilder.DropIndex(
                name: "IX_Deals_FinishLevelId",
                table: "Deals");

            migrationBuilder.DropColumn(
                name: "FinishLevelId",
                table: "Deals");

            migrationBuilder.DropColumn(
                name: "FinishName",
                table: "Deals");

            migrationBuilder.DropColumn(
                name: "FinishPrice",
                table: "Deals");
        }
    }
}
