import {
  Home,
  LogOut,
  Package,
  PenLine,
  ReceiptText,
  ShoppingCart,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo-charolas-locas.png";
import { supabase } from "../lib/supabaseClient";
import { CodigosDescuento } from "./admin/CodigosDescuento";
import { EditarProductos } from "./admin/EditarProductos";
import { HistorialPedidos } from "./admin/HistorialPedidos";
import { ListaCompras } from "./admin/ListaCompras";
import { PedidoManual } from "./admin/PedidoManual";
import { inputBase } from "./admin/ui";

type Pestana = "historial" | "manual" | "compras" | "productos" | "descuentos";

const pestanas: {
  id: Pestana;
  label: string;
  corto: string;
  icono: LucideIcon;
  titulo: string;
  descripcion: string;
}[] = [
  {
    id: "historial",
    label: "Pedidos",
    corto: "Pedidos",
    icono: ReceiptText,
    titulo: "Pedidos",
    descripcion: "Todo lo que se pidió, día por día. Toca un pedido para ver el detalle.",
  },
  {
    id: "manual",
    label: "Pedido especial",
    corto: "Especial",
    icono: PenLine,
    titulo: "Pedido especial",
    descripcion: "Para cosas que no están en el menú. Suma al total del día.",
  },
  {
    id: "compras",
    label: "Lista de compras",
    corto: "Compras",
    icono: ShoppingCart,
    titulo: "Lista de compras",
    descripcion: "Lo que falta comprar. Se actualiza sola en todos los celulares.",
  },
  {
    id: "productos",
    label: "Productos",
    corto: "Productos",
    icono: Package,
    titulo: "Productos",
    descripcion: "Cambia precios y descripciones; se ven al instante en la página.",
  },
  {
    id: "descuentos",
    label: "Descuentos",
    corto: "Códigos",
    icono: Ticket,
    titulo: "Códigos de descuento",
    descripcion: "Crea códigos, apágalos o compártelos con tus clientes.",
  },
];

export function AdminPedidos() {
  const [sesionIniciada, setSesionIniciada] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [pestana, setPestana] = useState<Pestana>("historial");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesionIniciada(!!data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nuevaSesion) => {
        setSesionIniciada(!!nuevaSesion);
      },
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoginError("Correo o contraseña incorrectos.");
    }
  };

  if (sesionIniciada === null) {
    return null;
  }

  if (!sesionIniciada) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-pink-100/60"
        >
          <img
            src={logo}
            alt="Charolas Locas"
            className="mx-auto h-20 w-20 object-contain"
          />
          <h1 className="mt-4 text-center text-2xl font-black">
            Acceso del equipo
          </h1>
          <p className="mt-1 text-center text-sm font-medium text-slate-500">
            Inicia sesión para ver pedidos y editar productos.
          </p>

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Correo"
            autoComplete="email"
            className={`${inputBase} mt-6`}
          />

          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Contraseña"
            autoComplete="current-password"
            className={`${inputBase} mt-3`}
          />

          {loginError && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-600">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-pink-600 to-orange-500 p-3.5 text-base font-black text-white shadow-lg shadow-pink-200 transition hover:brightness-105"
          >
            Entrar
          </button>

          <Link
            to="/"
            className="mt-5 flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800"
          >
            <Home size={16} />
            Volver al inicio
          </Link>
        </form>
      </div>
    );
  }

  const actual = pestanas.find((item) => item.id === pestana) ?? pestanas[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900 sm:pb-12">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <img
            src={logo}
            alt=""
            className="h-10 w-10 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-[.18em] text-pink-600">
              Panel del equipo
            </p>
            <h1 className="truncate text-lg font-black leading-tight">
              Charolas Locas
            </h1>
          </div>

          <Link
            to="/"
            className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 sm:flex"
          >
            <Home size={16} />
            Ver tienda
          </Link>

          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200"
          >
            <LogOut size={16} />
            Salir
          </button>
        </div>

        <nav
          aria-label="Secciones del panel"
          className="mx-auto hidden max-w-4xl gap-1 px-4 sm:flex"
        >
          {pestanas.map((item) => {
            const Icono = item.icono;
            const activa = pestana === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPestana(item.id)}
                aria-current={activa ? "page" : undefined}
                className={`flex items-center gap-2 border-b-[3px] px-4 py-3 text-sm font-black transition ${
                  activa
                    ? "border-pink-600 text-pink-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icono size={17} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-5">
          <h2 className="text-2xl font-black">{actual.titulo}</h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {actual.descripcion}
          </p>
        </div>

        {pestana === "historial" && <HistorialPedidos />}
        {pestana === "manual" && <PedidoManual />}
        {pestana === "compras" && <ListaCompras />}
        {pestana === "productos" && <EditarProductos />}
        {pestana === "descuentos" && <CodigosDescuento />}
      </main>

      <nav
        aria-label="Secciones del panel"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        {pestanas.map((item) => {
          const Icono = item.icono;
          const activa = pestana === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPestana(item.id)}
              aria-current={activa ? "page" : undefined}
              className={`flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-black ${
                activa ? "text-pink-700" : "text-slate-500"
              }`}
            >
              <span
                className={`grid h-8 w-12 place-items-center rounded-full transition ${
                  activa ? "bg-pink-100" : ""
                }`}
              >
                <Icono size={20} />
              </span>
              {item.corto}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
