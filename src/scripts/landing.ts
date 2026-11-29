// Arranque de la landing.
// 1) Si este navegador tiene contenido publicado desde /admin, lo usa en lugar del compilado.
// 2) Con ?preview (iframe del panel) muestra el borrador y escucha cambios en vivo.
import base from "../data/contenido.json";
import type { Contenido } from "../lib/tipos";
import { render, temaCSS } from "../lib/render";
import { almacen, completar } from "../lib/almacen";
import { iniciarInteracciones } from "../lib/interacciones";
import { iniciarMovimiento } from "../lib/motion";

const app = document.getElementById("app")!;
const estiloTema = document.getElementById("tema") as HTMLStyleElement;
const esVista = new URLSearchParams(location.search).has("preview");
const BASE = base as unknown as Contenido;

let deshacer: Array<() => void> = [];

function montar(c: Contenido | null, { entrada = true } = {}) {
  deshacer.forEach((f) => f());
  deshacer = [];
  const contenido = c ?? BASE;
  if (c) {
    const y = scrollY;
    app.innerHTML = render(contenido);
    estiloTema.textContent = temaCSS(contenido);
    if (!entrada) scrollTo(0, y);
  }
  document.documentElement.classList.remove("ov");
  deshacer.push(iniciarInteracciones(app, contenido));
  deshacer.push(iniciarMovimiento(app, { entrada }));
}

const guardado = esVista ? almacen.leerBorrador() ?? almacen.leerPublicado() : almacen.leerPublicado();
montar(guardado ? completar(BASE, guardado) : null);

if (esVista) {
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin || e.data?.tipo !== "cocow:vista") return;
    montar(completar(BASE, e.data.contenido), { entrada: false });
  });
  window.parent?.postMessage({ tipo: "cocow:lista" }, location.origin);
}

// Si otra pestaña publica cambios, esta se actualiza.
window.addEventListener("storage", (e) => {
  if (!esVista && e.key === almacen.CLAVE_PUBLICADO) {
    const p = almacen.leerPublicado();
    montar(p ? completar(BASE, p) : BASE, { entrada: false });
  }
});
