import { Check, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PedidoSkeleton } from "../../components/Skeletons";
import {
  agregarCompra,
  borrarCompra,
  borrarComprados,
  listarCompras,
  marcarComprado,
  suscribirseACompras,
  type ArticuloCompra,
} from "../../services/comprasService";
import { BotonesCompartir, Tarjeta, Vacio, inputBase } from "./ui";

/**
 * Lista de lo que hace falta comprar para el local. Solo la ve el equipo
 * (está dentro del panel con sesión) y se actualiza sola en todos los
 * celulares cuando alguien agrega o tacha algo.
 */
export function ListaCompras() {
  const [articulos, setArticulos] = useState<ArticuloCompra[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [producto, setProducto] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [guardando, setGuardando] = useState(false);

  const recargar = useCallback(
    () =>
      listarCompras()
        .then((lista) => {
          setArticulos(lista);
          setError(null);
        })
        .catch(() =>
          setError(
            "No se pudo cargar la lista. ¿Ya corriste supabase/lista_compras.sql?",
          ),
        )
        .finally(() => setCargando(false)),
    [],
  );

  useEffect(() => {
    void recargar();
    return suscribirseACompras(() => void recargar());
  }, [recargar]);

  const agregar = async (event: FormEvent) => {
    event.preventDefault();
    const nombre = producto.trim();
    if (!nombre) return;
    setGuardando(true);
    try {
      await agregarCompra(nombre, cantidad.trim());
      setProducto("");
      setCantidad("");
      await recargar();
    } catch {
      window.alert("No se pudo agregar. Revisa tu conexión.");
    } finally {
      setGuardando(false);
    }
  };

  const alternar = async (articulo: ArticuloCompra) => {
    // Se ve el cambio al instante; si falla, se recarga la lista real.
    setArticulos((lista) =>
      lista.map((a) =>
        a.id === articulo.id ? { ...a, comprado: !a.comprado } : a,
      ),
    );
    try {
      await marcarComprado(articulo.id, !articulo.comprado);
    } catch {
      void recargar();
    }
  };

  const quitar = async (articulo: ArticuloCompra) => {
    setArticulos((lista) => lista.filter((a) => a.id !== articulo.id));
    try {
      await borrarCompra(articulo.id);
    } catch {
      void recargar();
    }
  };

  const limpiarComprados = async () => {
    if (!window.confirm("¿Borrar de la lista todo lo que ya se compró?")) return;
    try {
      await borrarComprados();
      await recargar();
    } catch {
      window.alert("No se pudo limpiar la lista.");
    }
  };

  const pendientes = articulos.filter((a) => !a.comprado);
  const comprados = articulos.filter((a) => a.comprado);

  const textoWhatsApp = [
    "🛒 *Lista de compras · Charolas Locas*",
    "",
    ...pendientes.map(
      (a) => `• ${a.producto}${a.cantidad ? ` (${a.cantidad})` : ""}`,
    ),
  ].join("\n");

  const fila = (a: ArticuloCompra) => (
    <li
      key={a.id}
      className={`flex items-center gap-3 rounded-2xl border p-3 ${
        a.comprado
          ? "border-slate-200 bg-slate-100/70"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <button
        type="button"
        onClick={() => alternar(a)}
        aria-pressed={a.comprado}
        aria-label={`${a.comprado ? "Desmarcar" : "Marcar como comprado"}: ${a.producto}`}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 transition ${
          a.comprado
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 bg-white text-transparent hover:border-pink-500"
        }`}
      >
        <Check size={20} aria-hidden />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`text-base font-black leading-snug ${
            a.comprado ? "text-slate-400 line-through" : ""
          }`}
        >
          {a.producto}
        </p>
        <p className="flex flex-wrap gap-x-2 text-sm">
          {a.cantidad && (
            <span className="font-black text-pink-600">{a.cantidad}</span>
          )}
          {a.agregado_por && (
            <span className="truncate text-slate-400">
              {a.agregado_por.split("@")[0]}
            </span>
          )}
        </p>
      </div>

      <button
        type="button"
        onClick={() => quitar(a)}
        aria-label={`Quitar ${a.producto}`}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100"
      >
        <Trash2 size={16} aria-hidden />
      </button>
    </li>
  );

  return (
    <div className="space-y-5">
      <Tarjeta className="p-4">
        <form
          onSubmit={agregar}
          className="grid gap-3 sm:grid-cols-[1fr_170px_auto]"
        >
          <label className="sr-only" htmlFor="compra-producto">
            Producto
          </label>
          <input
            id="compra-producto"
            value={producto}
            onChange={(e) => setProducto(e.target.value)}
            placeholder="¿Qué falta? (ej. Fresas)"
            autoComplete="off"
            className={inputBase}
          />
          <label className="sr-only" htmlFor="compra-cantidad">
            Cantidad
          </label>
          <input
            id="compra-cantidad"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="Cantidad (opcional)"
            autoComplete="off"
            className={inputBase}
          />
          <button
            type="submit"
            disabled={guardando || !producto.trim()}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-3 text-base font-black text-white disabled:bg-slate-300"
          >
            <Plus size={18} aria-hidden /> Agregar
          </button>
        </form>
      </Tarjeta>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 font-bold text-red-600">{error}</p>
      )}

      {cargando ? (
        <div role="status" aria-label="Cargando lista" className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <PedidoSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {!articulos.length && !error && (
            <Vacio emoji="🎉">No falta nada por ahora.</Vacio>
          )}

          {pendientes.length > 0 && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-black">
                  Por comprar{" "}
                  <span className="rounded-full bg-pink-100 px-2.5 py-0.5 text-sm text-pink-700">
                    {pendientes.length}
                  </span>
                </h3>
                <BotonesCompartir
                  texto={textoWhatsApp}
                  titulo="Lista de compras · Charolas Locas"
                />
              </div>
              <ul className="space-y-2">{pendientes.map(fila)}</ul>
            </section>
          )}

          {comprados.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-black text-slate-500">
                  Ya comprado ({comprados.length})
                </h3>
                <button
                  type="button"
                  onClick={limpiarComprados}
                  className="rounded-xl bg-slate-200 px-3.5 py-2 text-sm font-black text-slate-700 hover:bg-slate-300"
                >
                  Borrar comprados
                </button>
              </div>
              <ul className="space-y-2">{comprados.map(fila)}</ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
