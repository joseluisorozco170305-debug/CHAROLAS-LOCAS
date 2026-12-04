import { Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  cambiarActivoCodigo,
  crearCodigo,
  eliminarCodigo,
  listarCodigos,
} from "../../services/codigosService";
import { SITIO_URL } from "../../shell/sitio";
import type { AplicaSobre, CodigoDescuento } from "../../types/codigo";
import { BotonesCompartir, Chip, Tarjeta, Vacio, inputBase } from "./ui";

const etiquetaSobre: Record<AplicaSobre, string> = {
  producto: "Solo productos (sin extras)",
  total: "Todo el pedido (con extras)",
};

const textoCodigo = (item: CodigoDescuento) =>
  [
    "🎟️ *Código de descuento · Charolas Locas*",
    "",
    `Usa *${item.codigo}* y llévate ${item.porcentaje}% de descuento ${
      item.aplica_sobre === "total"
        ? "en todo tu pedido"
        : "en tus productos (los extras se cobran normal)"
    } 🍓`,
    ...(SITIO_URL ? ["", `👉 ${SITIO_URL}`] : []),
  ].join("\n");

export function CodigosDescuento() {
  const [codigos, setCodigos] = useState<CodigoDescuento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [codigo, setCodigo] = useState("");
  const [porcentaje, setPorcentaje] = useState("10");
  const [aplicaSobre, setAplicaSobre] = useState<AplicaSobre>("producto");
  const [guardando, setGuardando] = useState(false);

  const cargar = () =>
    listarCodigos()
      .then((lista) => {
        setCodigos(lista);
        setError(null);
      })
      .catch(() =>
        setError(
          "No se pudieron cargar los códigos. ¿Ya corriste el script codigos_descuento.sql en Supabase?",
        ),
      )
      .finally(() => setCargando(false));

  useEffect(() => {
    void cargar();
  }, []);

  const handleCrear = async (event: FormEvent) => {
    event.preventDefault();

    const limpio = codigo.trim().toUpperCase().replace(/\s+/g, "");
    const pct = Number(porcentaje);

    if (!limpio) {
      setError("Escribe el nombre del código.");
      return;
    }

    if (!Number.isInteger(pct) || pct < 1 || pct > 100) {
      setError("El porcentaje debe ser un número entero entre 1 y 100.");
      return;
    }

    setGuardando(true);
    setError(null);

    try {
      await crearCodigo({ codigo: limpio, porcentaje: pct, aplica_sobre: aplicaSobre });
      setCodigo("");
      await cargar();
    } catch {
      setError("No se pudo crear el código. Puede que ya exista uno con ese nombre.");
    } finally {
      setGuardando(false);
    }
  };

  const handleActivo = async (item: CodigoDescuento) => {
    try {
      await cambiarActivoCodigo(item.id, !item.activo);
      await cargar();
    } catch {
      setError("No se pudo actualizar el código.");
    }
  };

  const handleEliminar = async (item: CodigoDescuento) => {
    if (!window.confirm(`¿Eliminar el código ${item.codigo}?`)) return;

    try {
      await eliminarCodigo(item.id);
      await cargar();
    } catch {
      setError("No se pudo eliminar el código.");
    }
  };

  return (
    <div className="space-y-6">
      <Tarjeta className="p-5">
        <form onSubmit={handleCrear}>
          <h3 className="text-lg font-black">Nuevo código</h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-slate-600">
                Nombre del código
              </span>
              <input
                type="text"
                value={codigo}
                onChange={(event) => setCodigo(event.target.value.toUpperCase())}
                placeholder="Ej. AMIGOS10"
                autoComplete="off"
                className={`${inputBase} mt-1 uppercase tracking-wide`}
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-600">
                Porcentaje de descuento
              </span>
              <div className="relative mt-1">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={porcentaje}
                  onChange={(event) => setPorcentaje(event.target.value)}
                  className={`${inputBase} pr-10`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-400">
                  %
                </span>
              </div>
            </label>
          </div>

          <fieldset className="mt-4">
            <legend className="text-sm font-bold text-slate-600">
              ¿Sobre qué se aplica?
            </legend>

            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {(Object.keys(etiquetaSobre) as AplicaSobre[]).map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setAplicaSobre(tipo)}
                  aria-pressed={aplicaSobre === tipo}
                  className={`rounded-xl border-2 p-3.5 text-left text-sm font-black transition ${
                    aplicaSobre === tipo
                      ? "border-pink-500 bg-pink-50 text-pink-700"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {etiquetaSobre[tipo]}
                </button>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={guardando}
            className="mt-5 w-full rounded-xl bg-pink-600 p-3.5 text-base font-black text-white hover:bg-pink-700 disabled:bg-pink-300"
          >
            {guardando ? "Guardando..." : "Crear código"}
          </button>
        </form>
      </Tarjeta>

      <section className="space-y-3">
        <h3 className="text-lg font-black">
          Códigos creados{" "}
          <span className="text-slate-400">({codigos.length})</span>
        </h3>

        {cargando && <p className="font-bold text-slate-500">Cargando...</p>}

        {!cargando && !codigos.length && (
          <Vacio emoji="🎟️">Todavía no hay códigos.</Vacio>
        )}

        {codigos.map((item) => (
          <Tarjeta
            key={item.id}
            className={`p-4 ${item.activo ? "" : "bg-slate-50 opacity-70"}`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-xl font-black tracking-wider">
                  {item.codigo}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Chip tono="rosa">{item.porcentaje}% OFF</Chip>
                  <span className="text-sm font-medium text-slate-500">
                    {etiquetaSobre[item.aplica_sobre]}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleActivo(item)}
                  aria-pressed={item.activo}
                  className={`rounded-xl px-4 py-2.5 text-sm font-black ${
                    item.activo
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {item.activo ? "Activo" : "Apagado"}
                </button>

                <button
                  type="button"
                  onClick={() => handleEliminar(item)}
                  aria-label={`Eliminar ${item.codigo}`}
                  className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>

            {item.activo && (
              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                <span className="text-sm font-bold text-slate-500">Compartir:</span>
                <BotonesCompartir
                  texto={textoCodigo(item)}
                  titulo={`Código ${item.codigo}`}
                  compacto
                />
              </div>
            )}
          </Tarjeta>
        ))}
      </section>
    </div>
  );
}
