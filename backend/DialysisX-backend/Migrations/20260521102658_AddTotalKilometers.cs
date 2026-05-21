using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DialysisX_backend.Migrations
{
    /// <inheritdoc />
    public partial class AddTotalKilometers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<double>(
                name: "Distance",
                table: "VideoRoutes",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "TotalKilometers",
                table: "Users",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Distance",
                table: "VideoRoutes");

            migrationBuilder.DropColumn(
                name: "TotalKilometers",
                table: "Users");
        }
    }
}
