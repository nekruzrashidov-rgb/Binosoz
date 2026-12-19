using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class BuildingTourData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "CeilingHeightM",
                table: "Buildings",
                type: "numeric(4,2)",
                precision: 4,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "CorridorHasWindow",
                table: "Buildings",
                type: "boolean",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "EntrancesCount",
                table: "Buildings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "FacadeAzimuthDeg",
                table: "Buildings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "FreightLiftsPerEntrance",
                table: "Buildings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "GroundFloorCommercial",
                table: "Buildings",
                type: "boolean",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "LiftsPerEntrance",
                table: "Buildings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ParkingEntranceSide",
                table: "Buildings",
                type: "character varying(1)",
                maxLength: 1,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ParkingSpaces",
                table: "Buildings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "ParkingUnderground",
                table: "Buildings",
                type: "boolean",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "StairType",
                table: "Buildings",
                type: "character varying(16)",
                maxLength: 16,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "TourDataVerifiedAt",
                table: "Buildings",
                type: "timestamp with time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CeilingHeightM",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "CorridorHasWindow",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "EntrancesCount",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "FacadeAzimuthDeg",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "FreightLiftsPerEntrance",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "GroundFloorCommercial",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "LiftsPerEntrance",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "ParkingEntranceSide",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "ParkingSpaces",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "ParkingUnderground",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "StairType",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "TourDataVerifiedAt",
                table: "Buildings");
        }
    }
}
