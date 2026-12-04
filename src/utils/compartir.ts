import type { CartItem } from "../types/cart";
import type { PedidoDB } from "../types/pedido";
import { formatPrice } from "./formatPrice";

export type TipoPedido = "web" | "local" | "especial";

export const numeroPedido = (pedido: PedidoDB) =>
  String(pedido.numero_pedido).padStart(3, "0");

export const tipoPedido = (pedido: PedidoDB): TipoPedido =>
  pedido.zona_entrega === "En el local"
    ? "local"
    : pedido.zona_entrega === "Pedido manual"
      ? "especial"
      : "web";

export const itemsDePedido = (pedido: PedidoDB): CartItem[] =>
  Array.isArray(pedido.items) ? (pedido.items as CartItem[]) : [];

export const horaPedido = (pedido: PedidoDB) =>
  new Date(pedido.created_at).toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
  });

/** "viernes, 4 de diciembre" */
export const fechaConDia = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

/** Suma o resta días a una fecha AAAA-MM-DD. */
export const moverDia = (iso: string, dias: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
};

/** Texto del pedido listo para mandar por WhatsApp o pegar donde sea. */
export const textoPedido = (pedido: PedidoDB) => {
  const lineas = [
    `🍓 *PEDIDO #${numeroPedido(pedido)}* · ${horaPedido(pedido)}`,
    `👤 ${pedido.nombre_cliente}`,
    `📦 ${pedido.zona_entrega || "—"}`,
    "",
  ];

  itemsDePedido(pedido).forEach((item) => {
    lineas.push(
      `• *${item.quantity} x ${item.productName}*${item.sizeName ? ` (${item.sizeName})` : ""}`,
    );
    item.selections?.forEach((sel) =>
      lineas.push(
        `   ${sel.groupTitle}: ${sel.options.map((o) => o.name).join(", ")}`,
      ),
    );
    if (item.notes) lineas.push(`   📝 ${item.notes}`);
  });

  if (pedido.codigo_descuento) {
    lineas.push("", `🎟️ Código: ${pedido.codigo_descuento}`);
  }
  if (pedido.ubicacion_url) lineas.push("", `📍 ${pedido.ubicacion_url}`);
  lineas.push("", `*TOTAL: ${formatPrice(Number(pedido.total))}*`);

  return lineas.join("\n");
};

/** Resumen de ventas del día para compartir con el equipo o el dueño. */
export const textoResumenDia = (fecha: string, pedidos: PedidoDB[]) => {
  const total = pedidos.reduce((s, p) => s + Number(p.total), 0);
  const porTipo = { web: 0, local: 0, especial: 0 };
  const vendidos = new Map<string, number>();

  pedidos.forEach((p) => {
    porTipo[tipoPedido(p)] += 1;
    itemsDePedido(p).forEach((item) =>
      vendidos.set(
        item.productName,
        (vendidos.get(item.productName) ?? 0) + Number(item.quantity),
      ),
    );
  });

  const top = [...vendidos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);

  return [
    "📊 *Resumen del día · Charolas Locas*",
    `📅 ${fechaConDia(fecha)}`,
    "",
    `🧾 Pedidos: *${pedidos.length}*`,
    `💰 Total: *${formatPrice(total)}*`,
    `🛒 Página: ${porTipo.web} · 🏪 Local: ${porTipo.local} · ✍️ Especial: ${porTipo.especial}`,
    ...(top.length
      ? ["", "*Lo que se vendió:*", ...top.map(([n, c]) => `• ${c} x ${n}`)]
      : []),
  ].join("\n");
};

export const copiarTexto = async (texto: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
};

export const puedeCompartirNativo = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

export const compartirNativo = async (texto: string, titulo?: string) => {
  try {
    await navigator.share({ title: titulo, text: texto });
  } catch {
    // La persona canceló el menú de compartir: no pasa nada.
  }
};

