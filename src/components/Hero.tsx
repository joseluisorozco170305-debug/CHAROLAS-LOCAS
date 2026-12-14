import { ArrowRight, MapPin, UtensilsCrossed } from "lucide-react";
import { config } from "../data/config";
import { getBusinessStatus } from "../utils/schedule";
import "./Hero.css";

const PALABRAS = ["locos.", "dulces.", "picositos.", "frescos."];
// [emoji, izquierda %, arriba %, tamaño rem, retraso s]
const FRUTAS = [
  ["🍓", 4, 22, 3, 0],
  ["🥭", 46, 14, 2.4, 1.2],
  ["🍇", 2, 78, 2.2, 2],
  ["🌶️", 48, 82, 2.4, 0.6],
  ["🍍", 92, 16, 2.8, 1.6],
] as const;

export function Hero() {
  const status = getBusinessStatus();

  return (
    <section id="inicio" className="hero">
      {/* Crema de fresa que escurre, como la del logo */}
      <div className="crema" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} style={{ height: 28 + ((i * 37) % 52), animationDelay: `${(i % 5) * 0.18}s` }} />
        ))}
      </div>

      {FRUTAS.map(([emoji, x, y, tam, retraso]) => (
        <span
          key={emoji}
          aria-hidden
          className="fruta"
          style={{ left: `${x}%`, top: `${y}%`, fontSize: `${tam}rem`, animationDelay: `${retraso}s` }}
        >
          {emoji}
        </span>
      ))}

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:pb-20">
        <div className="text-center lg:text-left">
          <span
            className={`inline-flex rounded-full px-4 py-2 text-sm font-black ${
              status.open ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {status.text}
          </span>

          <h1 className="titulo mt-5">
            Tus antojos se ponen
            <span className="ruleta" aria-label="más locos">
              <span aria-hidden>
                {[...PALABRAS, PALABRAS[0]].map((p, i) => (
                  <b key={i}>más {p}</b>
                ))}
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-700 lg:mx-0">
            Frutas con crema, snacks, charolas y una sección completa de Drinks.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <a href="#menu" className="boton inline-flex items-center justify-center gap-2 rounded-full bg-pink-600 px-8 py-4 text-lg font-black text-white">
              <UtensilsCrossed size={20} /> Ver menú <ArrowRight size={18} />
            </a>
            <a href={config.maps} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-black text-slate-900 ring-2 ring-pink-200">
              <MapPin size={19} className="text-pink-600" /> Ver ubicación
            </a>
          </div>
        </div>

        <div className="charola relative mx-auto w-full max-w-sm lg:max-w-md">
          <video
            className="aspect-[4/5] w-full object-cover"
            src="/videos/hero-charolas.mp4"
            poster="/videos/hero-poster.jpg"
            autoPlay
            loop
            muted
            playsInline
            aria-label="Algunos de los productos de Charolas Locas"
          />
          <p className="sello">Hecho al momento 💕</p>
        </div>
      </div>

    </section>
  );
}
