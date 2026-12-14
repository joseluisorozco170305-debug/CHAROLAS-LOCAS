import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { LOCAL_COORDS, distanciaKm } from "../data/envio";

const RADIO_KM = 0.4; // qué tan cerca es "estar en la zona"
const ESPERA_CARRITO_MS = 20_000;
const CLAVE = "charolas-avisos"; // "si" | "no"
const CLAVE_CERCA = "charolas-aviso-cerca"; // día del último aviso

const hayAvisos = () => "Notification" in window && "serviceWorker" in navigator;

const notificar = async (titulo: string, body: string, tag: string) => {
  if (!hayAvisos() || Notification.permission !== "granted") return;
  const registro = await navigator.serviceWorker.ready;
  await registro.showNotification(titulo, { body, tag, icon: "/icon-192.png" });
};

export function Avisos({ onOpenCart }: { onOpenCart: () => void }) {
  const { items } = useCart();
  const hayCarrito = useRef(items.length > 0);
  const [pendiente, setPendiente] = useState(() => items.length > 0);
  const [cerca, setCerca] = useState(false);
  const [eleccion, setEleccion] = useState(() => localStorage.getItem(CLAVE));

  useEffect(() => {
    hayCarrito.current = items.length > 0;
  }, [items]);

  useEffect(() => {
    if (hayAvisos()) void navigator.serviceWorker.register("/sw.js");
  }, []);

  // Carrito lleno y se salió sin mandar el pedido
  useEffect(() => {
    let reloj: number | undefined;
    const alCambiar = () => {
      window.clearTimeout(reloj);
      if (!hayCarrito.current) return;
      if (document.visibilityState === "visible") return setPendiente(true);
      reloj = window.setTimeout(() => {
        if (hayCarrito.current)
          void notificar(
            "Tu pedido NO se ha enviado 🍓",
            "El local todavía no sabe de tu pedido. Toca para terminarlo.",
            "carrito",
          );
      }, ESPERA_CARRITO_MS);
    };
    document.addEventListener("visibilitychange", alCambiar);
    return () => {
      window.clearTimeout(reloj);
      document.removeEventListener("visibilitychange", alCambiar);
    };
  }, []);

  // Cerca del local (solo con la página abierta y si el cliente aceptó)
  useEffect(() => {
    if (eleccion !== "si" || !("geolocation" in navigator)) return;
    const id = navigator.geolocation.watchPosition(({ coords }) => {
      const esCerca =
        distanciaKm({ lat: coords.latitude, lng: coords.longitude }, LOCAL_COORDS) <= RADIO_KM;
      setCerca(esCerca);
      const hoy = new Date().toDateString();
      if (esCerca && localStorage.getItem(CLAVE_CERCA) !== hoy) {
        localStorage.setItem(CLAVE_CERCA, hoy);
        void notificar("¡Andas cerquita! 🍓", "Estás en la zona de Charolas Locas. Cáele por algo rico.", "cerca");
      }
    });
    return () => navigator.geolocation.clearWatch(id);
  }, [eleccion]);

  const decidir = async (quiere: boolean) => {
    if (quiere && hayAvisos()) await Notification.requestPermission();
    const valor = quiere ? "si" : "no";
    localStorage.setItem(CLAVE, valor);
    setEleccion(valor);
  };

  const aviso = pendiente && items.length > 0
    ? {
        texto: "Tu pedido aún no se envía. El local todavía no sabe de él.",
        si: "Ver carrito",
        onSi: () => { setPendiente(false); onOpenCart(); },
        onNo: () => setPendiente(false),
      }
    : eleccion === null
      ? {
          texto: "¿Te avisamos si dejas tu pedido sin enviar o si andas cerca del local?",
          si: "Activar avisos",
          onSi: () => void decidir(true),
          onNo: () => void decidir(false),
        }
      : cerca
        ? { texto: "¡Andas en la zona! Cáele por algo rico 🍓", si: "Va", onSi: () => setCerca(false), onNo: () => setCerca(false) }
        : null;

  if (!aviso) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-24 z-30 rounded-2xl border border-pink-200 bg-white p-4 shadow-xl md:inset-x-auto md:bottom-6 md:left-6 md:max-w-sm"
    >
      <p className="font-bold text-slate-800">{aviso.texto}</p>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={aviso.onNo} className="rounded-xl px-4 py-2 text-sm font-black text-slate-500">
          Ahora no
        </button>
        <button type="button" onClick={aviso.onSi} className="rounded-xl bg-pink-600 px-4 py-2 text-sm font-black text-white">
          {aviso.si}
        </button>
      </div>
    </div>
  );
}
