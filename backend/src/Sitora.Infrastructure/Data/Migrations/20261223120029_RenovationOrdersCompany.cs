using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class RenovationOrdersCompany : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "FrozenEstimateJson",
                table: "RenovationVariants",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CompanyAboutEn",
                table: "Organizations",
                type: "character varying(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CompanyAboutRu",
                table: "Organizations",
                type: "character varying(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CompanyAboutTg",
                table: "Organizations",
                type: "character varying(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CompanyFoundedYear",
                table: "Organizations",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "CompanyShowCompletedApartments",
                table: "Organizations",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "CompanyShowCompletedBuildings",
                table: "Organizations",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "CompanyShowPlatformBuildings",
                table: "Organizations",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "CompanyShowUnderConstruction",
                table: "Organizations",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.CreateTable(
                name: "CompanyProjects",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                    NameRu = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    NameTg = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: true),
                    NameEn = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: true),
                    Address = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    Year = table.Column<int>(type: "integer", nullable: true),
                    ApartmentsCount = table.Column<int>(type: "integer", nullable: true),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    PhotoFileKey = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    PhotoContentType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    PhotoVersion = table.Column<long>(type: "bigint", nullable: true),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CompanyProjects", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RenovationOrders",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    OrganizationId = table.Column<Guid>(type: "uuid", nullable: false),
                    BuildingId = table.Column<Guid>(type: "uuid", nullable: false),
                    DealId = table.Column<Guid>(type: "uuid", nullable: false),
                    ApartmentId = table.Column<Guid>(type: "uuid", nullable: false),
                    VariantId = table.Column<Guid>(type: "uuid", nullable: false),
                    CustomerId = table.Column<Guid>(type: "uuid", nullable: false),
                    Stage = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    StageChangedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EstimateJson = table.Column<string>(type: "jsonb", nullable: false),
                    Total = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    DueDate = table.Column<DateOnly>(type: "date", nullable: true),
                    WorkerIds = table.Column<List<Guid>>(type: "uuid[]", nullable: false),
                    MaterialsAddedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    AcceptedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    AcceptanceDocumentId = table.Column<Guid>(type: "uuid", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RenovationOrders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RenovationOrders_Apartments_ApartmentId",
                        column: x => x.ApartmentId,
                        principalTable: "Apartments",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_RenovationOrders_Deals_DealId",
                        column: x => x.DealId,
                        principalTable: "Deals",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_RenovationOrders_RenovationVariants_VariantId",
                        column: x => x.VariantId,
                        principalTable: "RenovationVariants",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RenovationOrderPhotos",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    OrderId = table.Column<Guid>(type: "uuid", nullable: false),
                    Stage = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    TakenOn = table.Column<DateOnly>(type: "date", nullable: false),
                    Caption = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    FileKey = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    ContentType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RenovationOrderPhotos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RenovationOrderPhotos_RenovationOrders_OrderId",
                        column: x => x.OrderId,
                        principalTable: "RenovationOrders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CompanyProjects_OrganizationId",
                table: "CompanyProjects",
                column: "OrganizationId");

            migrationBuilder.CreateIndex(
                name: "IX_RenovationOrderPhotos_OrderId_Stage",
                table: "RenovationOrderPhotos",
                columns: new[] { "OrderId", "Stage" });

            migrationBuilder.CreateIndex(
                name: "IX_RenovationOrders_ApartmentId",
                table: "RenovationOrders",
                column: "ApartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_RenovationOrders_DealId_Stage",
                table: "RenovationOrders",
                columns: new[] { "DealId", "Stage" });

            migrationBuilder.CreateIndex(
                name: "IX_RenovationOrders_OrganizationId_BuildingId",
                table: "RenovationOrders",
                columns: new[] { "OrganizationId", "BuildingId" });

            migrationBuilder.CreateIndex(
                name: "IX_RenovationOrders_VariantId",
                table: "RenovationOrders",
                column: "VariantId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CompanyProjects");

            migrationBuilder.DropTable(
                name: "RenovationOrderPhotos");

            migrationBuilder.DropTable(
                name: "RenovationOrders");

            migrationBuilder.DropColumn(
                name: "FrozenEstimateJson",
                table: "RenovationVariants");

            migrationBuilder.DropColumn(
                name: "CompanyAboutEn",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyAboutRu",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyAboutTg",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyFoundedYear",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyShowCompletedApartments",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyShowCompletedBuildings",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyShowPlatformBuildings",
                table: "Organizations");

            migrationBuilder.DropColumn(
                name: "CompanyShowUnderConstruction",
                table: "Organizations");
        }
    }
}
