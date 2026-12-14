import {
  ArrowRight,
  Camera,
  CreditCard,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";
import logo from "./assets/logo-charolas-locas.png";
import { PromoSection } from "./components/PromoSection";
import { WednesdayBanner } from "./components/WednesdayBanner";
import { promosVigentes } from "./data/promos";
import { Hero } from "./components/Hero";
import { Avisos } from "./components/Avisos";
import { CartDrawer } from "./components/CartDrawer";
import { MenuSection } from "./components/MenuSection";
import { FirstTimeSection } from "./components/FirstTimeSection";
import { ScheduleSection } from "./components/ScheduleSection";
import { ShippingSection } from "./components/ShippingSection";
import { PaymentSection } from "./components/PaymentSection";
import { ScrollToTop } from "./components/ScrollToTop";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { AddToCartToast } from "./components/AddToCartToast";
import { useCart } from "./context/CartContext";
import { config } from "./data/config";
import { formatPrice } from "./utils/formatPrice";
import { getBusinessStatus } from "./utils/schedule";
import { whatsappUrl } from "./utils/whatsapp";

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const status = getBusinessStatus();
  const hayPromos = promosVigentes().length > 0;
  const { items, total } = useCart();

  return (
    <div className="min-h-screen bg-[#fff8fb] pb-20 text-slate-900 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-pink-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex items-center gap-3" aria-label="Charolas Locas, ir al inicio">
            <img
              src={logo}
              alt="Logo CHAROLAS LOCAS"
              className="h-14 w-14 rounded-2xl object-cover shadow-sm"
            />

            <div>
              <p className="font-black leading-none text-pink-600">
                CHAROLAS
              </p>
              <p className="font-black leading-none text-orange-500">
                LOCAS
              </p>
            </div>
          </a>

          <nav className="hidden gap-7 md:flex">
            <a href="#inicio" className="font-bold text-slate-600 hover:text-pink-600">
              Inicio
            </a>
            <a href="#menu" className="font-bold text-slate-600 hover:text-pink-600">
              Menú
            </a>
            {hayPromos && (
              <a href="#promos" className="font-bold text-orange-500 hover:text-pink-600">
                Promos
              </a>
            )}
            <a href="#horarios" className="font-bold text-slate-600 hover:text-pink-600">
              Horarios
            </a>
            <a href="#envios" className="font-bold text-slate-600 hover:text-pink-600">
              Envíos
            </a>
            <a href="#contacto" className="font-bold text-slate-600 hover:text-pink-600">
              Contacto
            </a>
          </nav>

          <div className="flex gap-2">
            <a
              href="#pago"
              className="hidden items-center gap-2 rounded-2xl bg-slate-950 px-4 font-black text-white transition hover:bg-pink-600 sm:inline-flex"
            >
              <CreditCard size={18} />
              Datos de pago
            </a>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative grid h-11 w-11 place-items-center rounded-2xl bg-pink-50 text-pink-600"
            >
              <ShoppingBag size={21} />

              {items.length > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-orange-500 px-1.5 text-xs font-black text-white">
                  {items.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 md:hidden"
            >
              <Menu size={21} />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t border-pink-100 bg-white px-4 py-3 md:hidden">
            {[
              ["Inicio", "#inicio"],
              ["Menú", "#menu"],
              ["💳 Datos de pago", "#pago"],
              ...(hayPromos ? [["Promos", "#promos"]] : []),
              ["Horarios", "#horarios"],
              ["Envíos", "#envios"],
              ["Contacto", "#contacto"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-4 py-3 font-bold"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <WednesdayBanner />

      <main>
        <Hero />

        <PromoSection />
        <FirstTimeSection />
        <MenuSection />
        <PaymentSection />
        <ScheduleSection />
        <ShippingSection />

        <section id="contacto" className="relative overflow-x-clip py-20 sm:py-24">
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-orange-200/40 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <p className="soft-heading text-base font-extrabold tracking-[.08em] text-pink-500">
                Estamos cerca 💕
              </p>
              <h2 className="soft-heading mt-1 text-4xl font-black leading-tight text-rose-950 sm:text-5xl">
                ¿Se te antojó? Contáctanos
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
              {/* WhatsApp: lo principal */}
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noreferrer"
                className="group relative flex min-h-[19rem] flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-600 via-rose-500 to-orange-400 p-7 text-white shadow-xl shadow-pink-200 transition hover:-translate-y-1 col-span-2 lg:row-span-2 sm:p-9"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(255,255,255,.2) 1.4px, transparent 1.6px)",
                    backgroundSize: "16px 16px",
                  }}
                />
                <img
                  src="/menu-3d/fresa.webp"
                  alt=""
                  loading="lazy"
                  className="pointer-events-none absolute -bottom-6 -right-4 w-44 rotate-12 drop-shadow-[0_18px_22px_rgba(0,0,0,.25)] transition duration-500 group-hover:rotate-3 group-hover:scale-110 sm:w-56"
                />
                <img
                  src="/menu-3d/frappe.webp"
                  alt=""
                  loading="lazy"
                  className="pointer-events-none absolute bottom-7 right-48 hidden w-20 -rotate-12 drop-shadow-[0_10px_12px_rgba(0,0,0,.2)] transition duration-500 group-hover:-translate-y-2 sm:block sm:right-56"
                />

                <div className="relative">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-black uppercase tracking-wider backdrop-blur">
                    <MessageCircle size={14} />
                    WhatsApp
                  </span>
                  <h3 className="soft-heading mt-4 max-w-xs text-4xl font-black leading-[.95] sm:text-5xl">
                    Pide o pregunta lo que quieras
                  </h3>
                  <p className="mt-3 max-w-xs font-semibold text-white/85">
                    Te respondemos rapidito. También puedes armar tu pedido en el
                    menú y llega directo aquí.
                  </p>
                </div>

                <span className="relative mt-6 inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-5 py-3.5 font-black text-pink-600 shadow-lg transition group-hover:gap-3">
                  Escríbenos
                  <ArrowRight size={18} />
                </span>
              </a>

              {/* Instagram */}
              <a
                href={config.instagram}
                target="_blank"
                rel="noreferrer"
                className="group relative flex min-h-[9.5rem] items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-600 via-fuchsia-500 to-orange-400 p-6 text-white shadow-lg shadow-fuchsia-200 transition hover:-translate-y-1 col-span-2"
              >
                <div className="relative">
                  <p className="text-xs font-black uppercase tracking-wider text-white/75">
                    Síguenos
                  </p>
                  <p className="soft-heading mt-1 text-2xl font-black leading-tight sm:text-3xl">
                    @las_charolas_locas
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white/85">
                    Promos, novedades y antojos diarios ✨
                  </p>
                </div>
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur transition group-hover:rotate-6 group-hover:scale-110">
                  <Camera size={26} />
                </span>
              </a>

              {/* Ubicación */}
              <a
                href={config.maps}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-[9.5rem] flex-col justify-between rounded-[2rem] bg-white p-5 sm:p-6 shadow-[0_10px_30px_rgba(236,72,153,0.10)] ring-1 ring-pink-100 transition hover:-translate-y-1 hover:ring-pink-200"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-pink-100 text-pink-600 transition group-hover:bg-pink-600 group-hover:text-white">
                    <MapPin size={22} />
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-black ${
                      status.open
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        status.open ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {status.open ? "Abierto" : "Cerrado"}
                  </span>
                </div>
                <div>
                  <p className="soft-heading mt-4 text-xl font-black text-rose-950">
                    Visítanos
                  </p>
                  <p className="inline-flex items-center gap-1 text-sm font-bold text-pink-600">
                    Cómo llegar
                    <ArrowRight
                      size={15}
                      className="transition group-hover:translate-x-1"
                    />
                  </p>
                </div>
              </a>

              {/* Teléfono */}
              <a
                href={`tel:${config.phone}`}
                className="group flex min-h-[9.5rem] flex-col justify-between rounded-[2rem] bg-slate-950 p-5 sm:p-6 text-white shadow-lg shadow-slate-300 transition hover:-translate-y-1"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-pink-300 transition group-hover:bg-pink-500 group-hover:text-white">
                  <Phone size={22} />
                </span>
                <div>
                  <p className="mt-4 text-xs font-black uppercase tracking-wider text-slate-400">
                    Llámanos
                  </p>
                  <p className="soft-heading whitespace-nowrap text-base font-black sm:text-xl sm:tracking-wide">
                    {config.displayPhone}
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 px-4 py-10 text-center text-white">
        <img
          src={logo}
          alt=""
          className="mx-auto h-20 w-20 rounded-2xl object-cover"
        />
        <p className="mt-3 text-2xl font-black text-pink-400">
          CHAROLAS LOCAS
        </p>
        <p className="mt-2 text-sm text-slate-400">
          De todo, para todos.
        </p>
      </footer>

      {items.length > 0 && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-24 left-1/2 z-40 md:bottom-5 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-2xl bg-slate-950 px-5 py-4 font-black text-white shadow-2xl"
        >
          <ShoppingBag size={20} />
          Ver pedido ({items.length}) · {formatPrice(total)}
        </button>
      )}

      <AddToCartToast />
      <Avisos onOpenCart={() => setCartOpen(true)} />
      <ScrollToTop />
      <MobileBottomNav onOpenCart={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}

export default App;
