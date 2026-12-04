import {
  ChevronLeft,
  ChevronRight,
  Globe,
  MessageCircle,
  PenLine,
  Store,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  eliminarPedido,
  listarPedidosPorFecha,
  suscribirseATodosLosPedidos,
} from "../../services/pedidosService";
import { fechaMexicoISO } from "../../utils/fecha";
import { BotonDesplegar, DetallePedido } from "./DetallePedido";
import { PedidoSkeleton } from "../../components/Skeletons";
import type { PedidoDB } from "../../types/pedido";
import { formatPrice } from "../../utils/formatPrice";
import { whatsappCompartirUrl } from "../../utils/whatsapp";
import {
  fechaConDia,
  horaPedido,
  moverDia,
  numeroPedido,
  textoPedido,
  textoResumenDia,
  tipoPedido,
} from "../../utils/compartir";
import { BotonesCompartir, Chip, Dato, Tarjeta, Vacio } from "./ui";

const hoyISO = () => fechaMexicoISO();

function EtiquetaTipo({ pedido }: { pedido: PedidoDB }) {
  const tipo = tipoPedido(pedido);

  if (tipo === "local") {
    return (
      <Chip tono="naranja">
        <Store size={12} /> Local
      </Chip>
    );
  }
  if (tipo === "especial") {
    return (
      <Chip tono="morado">
        <PenLine size={12} /> Especial
      </Chip>
    );
  }
  return (
    <Chip tono="rosa">
      <Globe size={12} /> Página
    </Chip>
  );
}

export function HistorialPedidos() {
  const [fecha, setFecha] = useState(hoyISO());
  const [pedidos, setPedidos] = useState<PedidoDB[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});
  const [borrando, setBorrando] = useState<string | null>(null);

  const alternar = (id: string) =>
    setAbiertos((actual) => ({ ...actual, [id]: !actual[id] }));

  const recargar = useCallback(
    () =>
      listarPedidosPorFecha(fecha)
        .then((lista) => {
          setPedidos(lista);
          setError(null);
        })
        .catch(() => setError("No se pudo cargar el historial de ese día.")),
    [fecha],
  );

  useEffect(() => {
    let vigente = true;
    listarPedidosPorFecha(fecha)
      .then((lista) => {
        if (!vigente) return;
        setPedidos(lista);
        setError(null);
      })
      .catch(() => vigente && setError("No se pudo cargar el historial de ese día."))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [fecha]);

  // Pedidos nuevos (de la página o de la tablet del local) aparecen solos.
  useEffect(() => suscribirseATodosLosPedidos(() => void recargar()), [recargar]);

  const irAFecha = (nueva: string) => {
    if (!nueva || nueva > hoyISO() || nueva === fecha) return;
    setFecha(nueva);
    setCargando(true);
    setAbiertos({});
  };

  const handleEliminar = async (pedido: PedidoDB) => {
    const ok = window.confirm(
      `¿Eliminar el pedido #${numeroPedido(pedido)} de ${pedido.nombre_cliente} ($${Number(
        pedido.total,
      ).toFixed(2)})?\n\nYa no contará en el total del día. Esto no se puede deshacer.`,
    );
    if (!ok) return;

    setBorrando(pedido.id);
    try {
      await eliminarPedido(pedido.id);
      setPedidos((actual) => actual.filter((item) => item.id !== pedido.id));
    } catch (err) {
      window.alert(
        err instanceof Error && err.message === "sin-permiso"
          ? "Supabase no dejó borrarlo. Corre el script supabase/local_y_eliminar.sql en el SQL Editor."
          : "No se pudo eliminar el pedido. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setBorrando(null);
    }
  };

  const totalDelDia = pedidos.reduce(
    (suma, pedido) => suma + Number(pedido.total),
    0,
  );
  const ticket = pedidos.length ? totalDelDia / pedidos.length : 0;
  const esHoy = fecha === hoyISO();

  return (
    <div className="space-y-5">
      {/* Selector de día */}
      <Tarjeta className="flex flex-wrap items-center gap-2 p-3">
        <button
          type="button"
          onClick={() => irAFecha(moverDia(fecha, -1))}
          aria-label="Día anterior"
          className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-base font-black capitalize">
            {esHoy ? "Hoy · " : ""}
            {fechaConDia(fecha)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => irAFecha(moverDia(fecha, 1))}
          disabled={esHoy}
          aria-label="Día siguiente"
          className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <input
            type="date"
            value={fecha}
            max={hoyISO()}
            onChange={(event) => irAFecha(event.target.value)}
            aria-label="Elegir fecha"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold outline-none focus:border-pink-500"
          />
          {!esHoy && (
            <button
              type="button"
              onClick={() => irAFecha(hoyISO())}
              className="rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-black text-white"
            >
              Hoy
            </button>
          )}
        </div>
      </Tarjeta>

      {cargando && (
        <div role="status" aria-label="Cargando pedidos" className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-pink-100/70" />
            ))}
          </div>
          {Array.from({ length: 4 }, (_, i) => (
            <PedidoSkeleton key={i} />
          ))}
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 p-4 font-bold text-red-600">{error}</p>
      )}

      {!cargando && !error && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Dato etiqueta="Pedidos" valor={String(pedidos.length)} />
            <Dato etiqueta="Total del día" valor={formatPrice(totalDelDia)} destacado />
            <Dato etiqueta="Ticket prom." valor={formatPrice(ticket)} />
          </div>

          {pedidos.length > 0 && (
            <Tarjeta className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-black">Resumen del día</p>
                <p className="text-sm font-medium text-slate-500">
                  Totales y lo más vendido, listo para mandar.
                </p>
              </div>
              <BotonesCompartir
                texto={textoResumenDia(fecha, pedidos)}
                titulo="Resumen del día · Charolas Locas"
              />
            </Tarjeta>
          )}

          <div className="space-y-3">
            {pedidos.map((pedido) => (
              <Tarjeta
                key={pedido.id}
                className={`p-3 transition sm:p-4 ${
                  borrando === pedido.id ? "opacity-40" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => alternar(pedido.id)}
                    aria-expanded={!!abiertos[pedido.id]}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="grid h-12 w-14 shrink-0 place-items-center rounded-xl bg-slate-900 text-base font-black text-white">
                      #{numeroPedido(pedido)}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-black">
                        {pedido.nombre_cliente}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                        <span className="font-bold">{horaPedido(pedido)}</span>
                        <EtiquetaTipo pedido={pedido} />
                      </p>
                    </div>

                    <p className="shrink-0 text-lg font-black">
                      {formatPrice(Number(pedido.total))}
                    </p>

                    <BotonDesplegar abierto={!!abiertos[pedido.id]} />
                  </button>

                  <a
                    href={whatsappCompartirUrl(textoPedido(pedido))}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Compartir pedido ${numeroPedido(pedido)} por WhatsApp`}
                    title="Compartir por WhatsApp"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100"
                  >
                    <MessageCircle size={19} />
                  </a>
                </div>

                {abiertos[pedido.id] && (
                  <>
                    <DetallePedido pedido={pedido} />

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <BotonesCompartir
                        texto={textoPedido(pedido)}
                        titulo={`Pedido #${numeroPedido(pedido)}`}
                      />
                      <button
                        type="button"
                        onClick={() => handleEliminar(pedido)}
                        disabled={borrando === pedido.id}
                        className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-black text-red-600 transition hover:bg-red-100"
                      >
                        <Trash2 size={16} /> Eliminar
                      </button>
                    </div>
                  </>
                )}
              </Tarjeta>
            ))}

            {!pedidos.length && <Vacio emoji="🍓">No hubo pedidos ese día.</Vacio>}
          </div>
        </>
      )}
    </div>
  );
}
