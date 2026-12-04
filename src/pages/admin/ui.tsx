import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  compartirNativo,
  copiarTexto,
  puedeCompartirNativo,
} from "../../utils/compartir";
import { whatsappCompartirUrl } from "../../utils/whatsapp";

/** Tarjeta blanca base del panel. */
export function Tarjeta({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

/** Número grande con su etiqueta (resúmenes). */
export function Dato({
  etiqueta,
  valor,
  destacado = false,
}: {
  etiqueta: string;
  valor: string;
  destacado?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-4 ${
        destacado
          ? "bg-gradient-to-br from-pink-600 to-orange-500 text-white"
          : "border border-slate-200 bg-white"
      }`}
    >
      <p
        className={`text-xs font-bold uppercase tracking-wide ${
          destacado ? "text-white/80" : "text-slate-500"
        }`}
      >
        {etiqueta}
      </p>
      <p className="mt-1 text-2xl font-black leading-none sm:text-3xl">
        {valor}
      </p>
    </div>
  );
}

const tonos = {
  rosa: "bg-pink-50 text-pink-700",
  naranja: "bg-orange-50 text-orange-700",
  morado: "bg-violet-50 text-violet-700",
  verde: "bg-emerald-50 text-emerald-700",
  gris: "bg-slate-100 text-slate-600",
} as const;

export function Chip({
  children,
  tono = "gris",
}: {
  children: ReactNode;
  tono?: keyof typeof tonos;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-black ${tonos[tono]}`}
    >
      {children}
    </span>
  );
}

export function Vacio({ emoji, children }: { emoji: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 p-8 text-center">
      <p className="text-3xl">{emoji}</p>
      <p className="mt-2 font-bold text-slate-500">{children}</p>
    </div>
  );
}

export const inputBase =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base font-semibold text-slate-900 outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:border-pink-500 focus:ring-4 focus:ring-pink-100";

/** WhatsApp + Copiar + menú nativo de compartir del celular. */
export function BotonesCompartir({
  texto,
  titulo,
  compacto = false,
}: {
  texto: string;
  titulo?: string;
  compacto?: boolean;
}) {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    if (await copiarTexto(texto)) {
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    }
  };

  const base = compacto
    ? "grid h-10 w-10 place-items-center rounded-xl"
    : "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black";

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={whatsappCompartirUrl(texto)}
        target="_blank"
        rel="noreferrer"
        aria-label="Mandar por WhatsApp"
        title="Mandar por WhatsApp"
        className={`${base} bg-emerald-500 text-white transition hover:bg-emerald-600`}
      >
        <MessageCircle size={17} aria-hidden />
        {!compacto && "WhatsApp"}
      </a>

      <button
        type="button"
        onClick={copiar}
        aria-label="Copiar texto"
        title="Copiar texto"
        className={`${base} bg-slate-100 text-slate-700 transition hover:bg-slate-200`}
      >
        {copiado ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}
        {!compacto && (copiado ? "¡Copiado!" : "Copiar")}
      </button>

      {puedeCompartirNativo() && (
        <button
          type="button"
          onClick={() => void compartirNativo(texto, titulo)}
          aria-label="Más opciones para compartir"
          title="Más opciones"
          className={`${base} bg-slate-100 text-slate-700 transition hover:bg-slate-200`}
        >
          <Share2 size={17} aria-hidden />
          {!compacto && "Más"}
        </button>
      )}
    </div>
  );
}
