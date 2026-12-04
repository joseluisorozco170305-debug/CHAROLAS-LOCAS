import { ChevronDown, MapPin, StickyNote, Ticket } from "lucide-react";
import type { PedidoDB } from "../../types/pedido";
import { itemsDePedido } from "../../utils/compartir";
import { formatPrice } from "../../utils/formatPrice";

export const BotonDesplegar = ({ abierto }: { abierto: boolean }) => (
  <ChevronDown
    size={20}
    className={`shrink-0 text-slate-400 transition-transform ${
      abierto ? "rotate-180" : ""
    }`}
  />
);

export function DetallePedido({ pedido }: { pedido: PedidoDB }) {
  const items = itemsDePedido(pedido);

  return (
    <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
      <ul className="space-y-2.5">
        {items.map((item, index) => (
          <li
            key={item.id ?? index}
            className="flex gap-3 rounded-xl bg-slate-50 p-3"
          >
            <span className="grid h-9 min-w-9 shrink-0 place-items-center rounded-lg bg-pink-600 px-2 text-sm font-black text-white">
              {item.quantity}×
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="font-black leading-snug">
                  {item.productName}
                  {item.sizeName && (
                    <span className="font-bold text-slate-500">
                      {" "}
                      · {item.sizeName}
                    </span>
                  )}
                </p>
                <p className="shrink-0 font-black text-slate-700">
                  {formatPrice(Number(item.subtotal))}
                </p>
              </div>

              {item.selections?.map((selection) => (
                <p
                  key={selection.groupId}
                  className="mt-1 text-sm leading-snug text-slate-600"
                >
                  <span className="font-bold text-slate-500">
                    {selection.groupTitle}:
                  </span>{" "}
                  {selection.options.map((option) => option.name).join(", ")}
                </p>
              ))}

              {item.notes && (
                <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1.5 text-sm font-bold text-amber-900">
                  <StickyNote size={15} className="mt-0.5 shrink-0" />
                  {item.notes}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-3">
          <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Entrega
          </dt>
          <dd className="mt-0.5 font-black">{pedido.zona_entrega || "—"}</dd>
        </div>

        {pedido.codigo_descuento && (
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Código de descuento
            </dt>
            <dd className="mt-0.5 flex items-center gap-1.5 font-black">
              <Ticket size={15} className="text-pink-600" />
              {pedido.codigo_descuento}
              {pedido.descuento_codigo
                ? ` (−${formatPrice(Number(pedido.descuento_codigo))})`
                : ""}
            </dd>
          </div>
        )}
      </dl>

      {pedido.ubicacion_url && (
        <a
          href={pedido.ubicacion_url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm font-black text-sky-700 transition hover:bg-sky-100"
        >
          <MapPin size={17} /> Abrir ubicación en Google Maps
        </a>
      )}

      <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-white">
        <span className="font-bold">Total</span>
        <strong className="text-xl">{formatPrice(Number(pedido.total))}</strong>
      </div>
    </div>
  );
}
