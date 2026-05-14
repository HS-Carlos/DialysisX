using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DialysisX_backend.Migrations
{
    /// <inheritdoc />
    public partial class RemoveLobbyIdUniqueConstraint : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_GameHistories_LobbyId",
                table: "GameHistories");

            migrationBuilder.CreateIndex(
                name: "IX_GameHistories_LobbyId",
                table: "GameHistories",
                column: "LobbyId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_GameHistories_LobbyId",
                table: "GameHistories");

            migrationBuilder.CreateIndex(
                name: "IX_GameHistories_LobbyId",
                table: "GameHistories",
                column: "LobbyId",
                unique: true);
        }
    }
}
