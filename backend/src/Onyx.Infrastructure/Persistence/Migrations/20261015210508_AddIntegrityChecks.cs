using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Onyx.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddIntegrityChecks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Integridad defensiva (auditoria S-01/S-07): nunca stock negativo ni cupones
            // sobre-utilizados, aunque la API tenga un bug.
            migrationBuilder.Sql(
                "ALTER TABLE producto_variantes ADD CONSTRAINT ck_producto_variantes_stock_nonnegative CHECK (stock >= 0);");
            migrationBuilder.Sql(
                "ALTER TABLE cupones ADD CONSTRAINT ck_cupones_usos CHECK (usos_maximos = 0 OR usos_actuales <= usos_maximos);");
            migrationBuilder.Sql(
                "CREATE UNIQUE INDEX IF NOT EXISTS uq_resenas_producto_usuario ON resenas (producto_id, usuario_id);");
            migrationBuilder.Sql(
                "CREATE UNIQUE INDEX IF NOT EXISTS uq_usuarios_email_ci ON usuarios (lower(email));");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP INDEX IF EXISTS uq_usuarios_email_ci;");
            migrationBuilder.Sql("DROP INDEX IF EXISTS uq_resenas_producto_usuario;");
            migrationBuilder.Sql("ALTER TABLE cupones DROP CONSTRAINT IF EXISTS ck_cupones_usos;");
            migrationBuilder.Sql("ALTER TABLE producto_variantes DROP CONSTRAINT IF EXISTS ck_producto_variantes_stock_nonnegative;");
        }
    }
}
