import { Check, ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { categorias } from "../../data/categorias";
import { useMenuConPreciosEstado } from "../../hooks/useMenuConPrecios";
import { guardarDescripcion, guardarPrecio } from "../../services/productosService";
import type { MenuProduct } from "../../types/product";
import { formatPrice } from "../../utils/formatPrice";
import { Tarjeta, inputBase } from "./ui";

const resumenPrecio = (product: MenuProduct, precios: Record<string, string>) => {
  const valores = Object.values(precios)
    .map(Number)
    .filter((n) => !Number.isNaN(n));
  if (!valores.length) return "—";
  const minimo = Math.min(...valores);
  return product.sizes && product.sizes.length > 1
    ? `desde ${formatPrice(minimo)}`
    : formatPrice(minimo);
};

type Cambios = { descripcion: string; precios: Record<string, string> };

const conCambios = (p: MenuProduct, c?: Cambios): MenuProduct =>
  !c
    ? p
    : {
        ...p,
        description: c.descripcion,
        sizes: p.sizes?.map((s) => ({ ...s, price: Number(c.precios[s.id] || s.price) })),
        basePrice: p.sizes ? p.basePrice : Number(c.precios[""] || p.basePrice),
      };

function FilaProducto({
  product,
  onGuardado,
}: {
  product: MenuProduct;
  onGuardado: (cambios: Cambios) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [descripcion, setDescripcion] = useState(product.description);
  const [precios, setPrecios] = useState<Record<string, string>>(() =>
    product.sizes
      ? Object.fromEntries(
          product.sizes.map((size) => [size.id, String(size.price)]),
        )
      : { "": String(product.basePrice ?? 0) },
  );
  const [vigentes, setVigentes] = useState(precios);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const handleGuardar = async () => {
    setGuardando(true);
    setGuardado(false);

    try {
      await guardarDescripcion(product.id, descripcion.trim());

      const tamanos = product.sizes
        ? product.sizes.map((size) => size.id)
        : [""];

      for (const tamanoId of tamanos) {
        const valor = Number(precios[tamanoId]);

        if (precios[tamanoId] !== "" && valor >= 0) {
          await guardarPrecio(product.id, tamanoId, valor);
        }
      }

      setVigentes(precios);
      onGuardado({ descripcion: descripcion.trim(), precios });
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2000);
    } catch {
      window.alert("No se pudo guardar. Intenta de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  const categoria = categorias.find((c) => c.id === product.categoryId);

  return (
    <Tarjeta className="overflow-hidden">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-pink-50 text-2xl">
          {categoria?.icono ?? "🍽️"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-black">{product.name}</p>
          <p className="truncate text-sm text-slate-500">
            {categoria?.nombre ?? product.categoryId}
          </p>
        </div>
        <p className="shrink-0 text-base font-black text-pink-700">
          {resumenPrecio(product, vigentes)}
        </p>
        <ChevronDown
          size={20}
          className={`shrink-0 text-slate-400 transition-transform ${abierto ? "rotate-180" : ""}`}
        />
      </button>

      {abierto && (
        <div className="space-y-4 border-t border-slate-100 bg-slate-50/60 p-4">
          <div>
            <label className="text-xs font-black uppercase tracking-wide text-slate-500">
              Descripción
            </label>
            <textarea
              value={descripcion}
              onChange={(event) => setDescripcion(event.target.value)}
              rows={3}
              className={`${inputBase} mt-1.5 text-sm`}
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase tracking-wide text-slate-500">
              {product.sizes ? "Precios por tamaño" : "Precio"}
            </label>

            <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
              {product.sizes ? (
                product.sizes.map((size) => (
                  <label key={size.id} className="block">
                    <span className="text-sm font-bold text-slate-600">
                      {size.name}
                    </span>
                    <div className="relative mt-1">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-slate-400">
                        $
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={precios[size.id] ?? ""}
                        onChange={(event) =>
                          setPrecios((valores) => ({
                            ...valores,
                            [size.id]: event.target.value,
                          }))
                        }
                        className={`${inputBase} pl-8`}
                      />
                    </div>
                  </label>
                ))
              ) : (
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-slate-400">
                    $
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={precios[""] ?? ""}
                    onChange={(event) =>
                      setPrecios((valores) => ({ ...valores, "": event.target.value }))
                    }
                    className={`${inputBase} pl-8`}
                  />
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuardar}
            disabled={guardando}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-black text-white transition sm:w-auto ${
              guardado ? "bg-emerald-500" : "bg-pink-600 hover:bg-pink-700"
            } disabled:bg-slate-300`}
          >
            {guardado && <Check size={18} />}
            {guardando ? "Guardando..." : guardado ? "Guardado" : "Guardar cambios"}
          </button>
        </div>
      )}
    </Tarjeta>
  );
}

export function EditarProductos() {
  const { menu, cargando } = useMenuConPreciosEstado();
  const [guardados, setGuardados] = useState<Record<string, Cambios>>({});
  const [categoria, setCategoria] = useState("todos");
  const [busqueda, setBusqueda] = useState("");

  const productosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return menu.filter((product) => {
      const categoriaOk =
        categoria === "todos" || product.categoryId === categoria;
      const busquedaOk = !texto || product.name.toLowerCase().includes(texto);

      return categoriaOk && busquedaOk;
    });
  }, [menu, categoria, busqueda]);

  const pildora = (activa: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-black transition ${
      activa
        ? "bg-slate-900 text-white"
        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300"
    }`;

  if (cargando) {
    return <p className="p-8 text-center font-bold text-slate-500">Cargando precios...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          placeholder="Buscar producto..."
          className={`${inputBase} pl-10`}
        />
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button
          type="button"
          onClick={() => setCategoria("todos")}
          className={pildora(categoria === "todos")}
        >
          Todos
        </button>
        {categorias.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategoria(item.id)}
            className={pildora(categoria === item.id)}
          >
            {item.icono} {item.nombre}
          </button>
        ))}
      </div>

      <p className="text-sm font-bold text-slate-500">
        {productosFiltrados.length} producto
        {productosFiltrados.length === 1 ? "" : "s"}
      </p>

      <div className="space-y-3">
        {productosFiltrados.map((product) => (
          <FilaProducto
            // Si llegan precios de la base después, la fila se vuelve a armar
            key={`${product.id}-${JSON.stringify([product.sizes, product.basePrice, product.description])}`}
            product={conCambios(product, guardados[product.id])}
            onGuardado={(c) => setGuardados((g) => ({ ...g, [product.id]: c }))}
          />
        ))}

        {!productosFiltrados.length && (
          <p className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center font-bold text-slate-500">
            No encontramos productos.
          </p>
        )}
      </div>
    </div>
  );
}
