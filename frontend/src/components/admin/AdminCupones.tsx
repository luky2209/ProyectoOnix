import { useEffect, useState } from "react";
import {
  listarCuponesAdmin,
  crearCupon,
  actualizarCupon,
  eliminarCupon,
  type CuponAdminDto,
  type CrearCuponDto,
  type TipoCupon,
} from "../../lib/api/admin";
import { formatearPrecio, formatearFecha } from "../../lib/format";
import { CabeceraSeccion, Cargando, Alerta, Boton, Chip, inputClass, etiquetaClass } from "./comun";

type FormState = {
  id: string | null;
  codigo: string;
  tipo: TipoCupon;
  valor: string;
  montoMinimo: string;
  activo: boolean;
  fechaInicio: string;
  fechaExpiracion: string;
  usosMaximos: string;
  descripcion: string;
};

function aInputFecha(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function aIso(valor: string): string | null {
  return valor ? new Date(valor).toISOString() : null;
}

/** Genera un codigo de cupon al azar (solo letras y numeros, como exige la API). */
function generarCodigo(): string {
  const numero = Math.floor(1000 + Math.random() * 9000);
  return `ONIX${numero}`;
}

function formVacio(): FormState {
  return {
    id: null,
    codigo: "",
    tipo: "Porcentaje",
    valor: "",
    montoMinimo: "0",
    activo: true,
    fechaInicio: "",
    fechaExpiracion: "",
    usosMaximos: "",
    descripcion: "",
  };
}

function formDesde(c: CuponAdminDto): FormState {
  return {
    id: c.id,
    codigo: c.codigo,
    tipo: c.tipo,
    valor: String(c.valor),
    montoMinimo: String(c.montoMinimo),
    activo: c.activo,
    fechaInicio: aInputFecha(c.fechaInicio),
    fechaExpiracion: aInputFecha(c.fechaExpiracion),
    usosMaximos: c.usosMaximos === null ? "" : String(c.usosMaximos),
    descripcion: c.descripcion ?? "",
  };
}

export function AdminCupones() {
  const [cupones, setCupones] = useState<CuponAdminDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState | null>(null);

  async function recargar() {
    setCargando(true);
    setError(null);
    try {
      setCupones(await listarCuponesAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los cupones");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  async function eliminar(c: CuponAdminDto) {
    if (!confirm(`¿Eliminar el cupón "${c.codigo}"?`)) return;
    setError(null);
    try {
      await eliminarCupon(c.id);
      await recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  if (form) {
    return (
      <FormCupon
        inicial={form}
        onCancelar={() => setForm(null)}
        onGuardado={async () => {
          setForm(null);
          await recargar();
        }}
      />
    );
  }

  return (
    <div>
      <CabeceraSeccion
        titulo="Cupones"
        descripcion="Códigos de descuento por porcentaje o monto fijo."
        acciones={<Boton onClick={() => setForm(formVacio())}>Nuevo cupón</Boton>}
      />

      {error && <div className="mb-4"><Alerta>{error}</Alerta></div>}

      {cargando ? (
        <Cargando />
      ) : cupones.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-secondary">No hay cupones.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-bg-secondary text-left text-text-secondary">
              <tr>
                <th className="px-3 py-2">Código</th>
                <th className="px-3 py-2">Descuento</th>
                <th className="px-3 py-2">Mínimo</th>
                <th className="px-3 py-2">Usos</th>
                <th className="px-3 py-2">Vigencia</th>
                <th className="px-3 py-2">Estado</th>
                <th className="px-3 py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {cupones.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2 font-medium text-text-primary">{c.codigo}</td>
                  <td className="px-3 py-2 text-text-primary">
                    {c.tipo === "Porcentaje" ? `${c.valor}%` : formatearPrecio(c.valor)}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{formatearPrecio(c.montoMinimo)}</td>
                  <td className="px-3 py-2 text-text-secondary">
                    {c.usosActuales}
                    {c.usosMaximos !== null ? ` / ${c.usosMaximos}` : ""}
                  </td>
                  <td className="px-3 py-2 text-xs text-text-secondary">
                    {c.fechaInicio ? `Desde ${formatearFecha(c.fechaInicio)}` : "Sin inicio"}
                    <br />
                    {c.fechaExpiracion ? `Hasta ${formatearFecha(c.fechaExpiracion)}` : "Sin vencimiento"}
                  </td>
                  <td className="px-3 py-2">
                    {c.activo ? <Chip color="verde">Activo</Chip> : <Chip color="gris">Inactivo</Chip>}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      <Boton variante="secundario" onClick={() => setForm(formDesde(c))}>
                        Editar
                      </Boton>
                      <Boton variante="peligro" onClick={() => eliminar(c)}>
                        Eliminar
                      </Boton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FormCupon({
  inicial,
  onCancelar,
  onGuardado,
}: {
  inicial: FormState;
  onCancelar: () => void;
  onGuardado: () => void;
}) {
  const [form, setForm] = useState<FormState>(inicial);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const esEdicion = form.id !== null;

  function set<K extends keyof FormState>(clave: K, valor: FormState[K]) {
    setForm((f) => ({ ...f, [clave]: valor }));
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setGuardando(true);
    try {
      const dto: CrearCuponDto = {
        codigo: form.codigo.trim().toUpperCase(),
        tipo: form.tipo,
        valor: Number(form.valor),
        montoMinimo: Number(form.montoMinimo || "0"),
        activo: form.activo,
        fechaInicio: aIso(form.fechaInicio),
        fechaExpiracion: aIso(form.fechaExpiracion),
        usosMaximos: form.usosMaximos.trim() === "" ? null : Number(form.usosMaximos),
        descripcion: form.descripcion.trim() || null,
      };

      if (esEdicion && form.id) {
        await actualizarCupon({ ...dto, id: form.id });
      } else {
        await crearCupon(dto);
      }
      onGuardado();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el cupón");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="space-y-4">
      <CabeceraSeccion
        titulo={esEdicion ? "Editar cupón" : "Nuevo cupón"}
        acciones={
          <div className="flex gap-2">
            <Boton type="button" variante="secundario" onClick={onCancelar}>
              Cancelar
            </Boton>
            <Boton type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Boton>
          </div>
        }
      />

      {error && <Alerta>{error}</Alerta>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={etiquetaClass}>Código (nombre del cupón)</label>
          <div className="flex items-start gap-2">
            <input
              required
              className={`${inputClass} uppercase`}
              value={form.codigo}
              onChange={(e) => set("codigo", e.target.value.toUpperCase())}
            />
            <Boton
              type="button"
              variante="secundario"
              className="mt-1 shrink-0"
              onClick={() => set("codigo", generarCodigo())}
            >
              Generar
            </Boton>
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            Es la palabra que el cliente escribe al pagar. Ej: ONIX10. Podés escribirla vos o tocar "Generar".
          </p>
        </div>
        <div>
          <label className={etiquetaClass}>Tipo</label>
          <select className={inputClass} value={form.tipo} onChange={(e) => set("tipo", e.target.value as TipoCupon)}>
            <option value="Porcentaje">Porcentaje (%)</option>
            <option value="MontoFijo">Monto fijo ($)</option>
          </select>
        </div>
        <div>
          <label className={etiquetaClass}>{form.tipo === "Porcentaje" ? "Valor de descuento (%)" : "Valor de descuento ($)"}</label>
          <input
            required
            type="number"
            min="0"
            step="0.01"
            className={inputClass}
            value={form.valor}
            onChange={(e) => set("valor", e.target.value)}
          />
        </div>
        <div>
          <label className={etiquetaClass}>Monto mínimo ($)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className={inputClass}
            value={form.montoMinimo}
            onChange={(e) => set("montoMinimo", e.target.value)}
          />
        </div>
        <div>
          <label className={etiquetaClass}>Inicio (opcional)</label>
          <input
            type="datetime-local"
            className={inputClass}
            value={form.fechaInicio}
            onChange={(e) => set("fechaInicio", e.target.value)}
          />
        </div>
        <div>
          <label className={etiquetaClass}>Vencimiento (opcional)</label>
          <input
            type="datetime-local"
            className={inputClass}
            value={form.fechaExpiracion}
            onChange={(e) => set("fechaExpiracion", e.target.value)}
          />
        </div>
        <div>
          <label className={etiquetaClass}>Usos máximos (opcional)</label>
          <input
            type="number"
            min="1"
            className={inputClass}
            value={form.usosMaximos}
            onChange={(e) => set("usosMaximos", e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 self-end text-sm text-text-primary">
          <input type="checkbox" checked={form.activo} onChange={(e) => set("activo", e.target.checked)} />
          Activo
        </label>
        <div className="sm:col-span-2">
          <label className={etiquetaClass}>Descripción (opcional)</label>
          <input className={inputClass} value={form.descripcion} onChange={(e) => set("descripcion", e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Boton type="button" variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
        <Boton type="submit" disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar"}
        </Boton>
      </div>
    </form>
  );
}
