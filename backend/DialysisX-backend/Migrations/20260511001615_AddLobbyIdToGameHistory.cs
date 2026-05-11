using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DialysisX_backend.Migrations
{
    /// <inheritdoc />
    public partial class AddLobbyIdToGameHistory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "LobbyId",
                table: "GameHistories",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_GameHistories_LobbyId",
                table: "GameHistories",
                column: "LobbyId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_GameHistories_LobbyId",
                table: "GameHistories");

            migrationBuilder.DropColumn(
                name: "LobbyId",
                table: "GameHistories");
        }
    }
}
