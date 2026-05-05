using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Game.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class FixGameContextModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "GameId",
                table: "LeaderboardEntries",
                newName: "Rank");

            migrationBuilder.RenameColumn(
                name: "DistanceCovered",
                table: "LeaderboardEntries",
                newName: "TotalTime");

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "LeaderboardEntries",
                type: "TEXT",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "INTEGER");

            migrationBuilder.AlterColumn<float>(
                name: "Position",
                table: "LeaderboardEntries",
                type: "REAL",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "INTEGER");

            migrationBuilder.AlterColumn<Guid>(
                name: "Id",
                table: "LeaderboardEntries",
                type: "TEXT",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "INTEGER")
                .OldAnnotation("Sqlite:Autoincrement", true);

            migrationBuilder.AddColumn<string>(
                name: "DisplayName",
                table: "LeaderboardEntries",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "HasFinished",
                table: "LeaderboardEntries",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<Guid>(
                name: "LeaderboardResultId",
                table: "LeaderboardEntries",
                type: "TEXT",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<float>(
                name: "Speed",
                table: "LeaderboardEntries",
                type: "REAL",
                nullable: false,
                defaultValue: 0f);

            migrationBuilder.CreateTable(
                name: "LeaderboardResults",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "TEXT", nullable: false),
                    SessionId = table.Column<string>(type: "TEXT", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LeaderboardResults", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_LeaderboardEntries_LeaderboardResultId",
                table: "LeaderboardEntries",
                column: "LeaderboardResultId");

            migrationBuilder.AddForeignKey(
                name: "FK_LeaderboardEntries_LeaderboardResults_LeaderboardResultId",
                table: "LeaderboardEntries",
                column: "LeaderboardResultId",
                principalTable: "LeaderboardResults",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_LeaderboardEntries_LeaderboardResults_LeaderboardResultId",
                table: "LeaderboardEntries");

            migrationBuilder.DropTable(
                name: "LeaderboardResults");

            migrationBuilder.DropIndex(
                name: "IX_LeaderboardEntries_LeaderboardResultId",
                table: "LeaderboardEntries");

            migrationBuilder.DropColumn(
                name: "DisplayName",
                table: "LeaderboardEntries");

            migrationBuilder.DropColumn(
                name: "HasFinished",
                table: "LeaderboardEntries");

            migrationBuilder.DropColumn(
                name: "LeaderboardResultId",
                table: "LeaderboardEntries");

            migrationBuilder.DropColumn(
                name: "Speed",
                table: "LeaderboardEntries");

            migrationBuilder.RenameColumn(
                name: "TotalTime",
                table: "LeaderboardEntries",
                newName: "DistanceCovered");

            migrationBuilder.RenameColumn(
                name: "Rank",
                table: "LeaderboardEntries",
                newName: "GameId");

            migrationBuilder.AlterColumn<int>(
                name: "UserId",
                table: "LeaderboardEntries",
                type: "INTEGER",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "TEXT");

            migrationBuilder.AlterColumn<int>(
                name: "Position",
                table: "LeaderboardEntries",
                type: "INTEGER",
                nullable: false,
                oldClrType: typeof(float),
                oldType: "REAL");

            migrationBuilder.AlterColumn<int>(
                name: "Id",
                table: "LeaderboardEntries",
                type: "INTEGER",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "TEXT")
                .Annotation("Sqlite:Autoincrement", true);
        }
    }
}
