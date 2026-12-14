import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppRouter } from "./AppRouter";
import { CartProvider } from "./context/CartContext";
import "../index.css";

console.info(
  "%c🍓 Charolas Locas%c\nSitio diseñado y desarrollado por Tomate Desarrollo Web",
  "font:900 18px system-ui;color:#db2777",
  "font:600 12px system-ui;color:#7c2d56",
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CartProvider>
      <AppRouter />
    </CartProvider>
  </StrictMode>,
);

// La animación de entrada se ve completa siempre que entran al inicio.
const splash = document.getElementById("splash");
if (splash) {
  window.setTimeout(
    () => {
      splash.classList.add("oculto");
      window.setTimeout(() => splash.remove(), 400);
    },
    location.pathname === "/" ? 3400 : 0,
  );
}
