using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Onyx.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Fase3y4_Carrito_Admin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "pedido_numero_seq");

            migrationBuilder.AddColumn<string>(
                name: "estado",
                table: "resenas",
                type: "character varying(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Pendiente");

            // Conserva el estado de las resenas ya moderadas: las aprobadas pasan a
            // 'Aprobada'. Se ejecuta antes de borrar la columna vieja para no perder datos.
            migrationBuilder.Sql(
                "UPDATE resenas SET estado = CASE WHEN aprobada THEN 'Aprobada' ELSE 'Pendiente' END;");

            migrationBuilder.DropColumn(
                name: "aprobada",
                table: "resenas");

            migrationBuilder.AddColumn<string>(
                name: "descripcion",
                table: "cupones",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "fecha_expiracion",
                table: "cupones",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "fecha_inicio",
                table: "cupones",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "monto_minimo",
                table: "cupones",
                type: "numeric(18,2)",
                precision: 18,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "usos_actuales",
                table: "cupones",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "usos_maximos",
                table: "cupones",
                type: "integer",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "aprobada",
                table: "resenas",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.Sql(
                "UPDATE resenas SET aprobada = (estado = 'Aprobada');");

            migrationBuilder.DropColumn(
                name: "estado",
                table: "resenas");

            migrationBuilder.DropColumn(
                name: "descripcion",
                table: "cupones");

            migrationBuilder.DropColumn(
                name: "fecha_expiracion",
                table: "cupones");

            migrationBuilder.DropColumn(
                name: "fecha_inicio",
                table: "cupones");

            migrationBuilder.DropColumn(
                name: "monto_minimo",
                table: "cupones");

            migrationBuilder.DropColumn(
                name: "usos_actuales",
                table: "cupones");

            migrationBuilder.DropColumn(
                name: "usos_maximos",
                table: "cupones");

            migrationBuilder.DropSequence(
                name: "pedido_numero_seq");
        }
    }
}
