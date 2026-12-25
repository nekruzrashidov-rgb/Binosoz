using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sitora.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class BlockWings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Wings",
                table: "Buildings",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Entrance",
                table: "Apartments",
                type: "integer",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Wings",
                table: "Buildings");

            migrationBuilder.DropColumn(
                name: "Entrance",
                table: "Apartments");
        }
    }
}
