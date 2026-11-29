// UN solo renderizador: contenido → HTML.
// Astro lo usa al compilar (lo que ve cualquier visitante) y el navegador lo usa
// para la vista previa del panel y para el contenido publicado en este navegador.
import type { Contenido, Proyecto, Servicio } from "./tipos";
import buhoFuente from "../../public/marca/isotipo-color.svg?raw";

/* El búho del hero va en línea para poder mover sus pupilas (mirar de un lado a otro).
   Se usa el SVG oficial tal cual; solo se agrupan pupila + brillo de cada ojo. */
const BUHO = (() => {
  const trazos = buhoFuente.match(/<path[^>]*\/>/g) ?? [];
  if (trazos.length !== 16) return `<img class="hero__buho" data-hero="buho" src="/marca/isotipo-color.svg" alt="" width="400" height="400">`;
  const ojo = (a: number) => `<g class="buho__pupila">${trazos[a]}${trazos[a + 1]}</g>`;
  return `<svg class="hero__buho" data-hero="buho" viewBox="0 0 400 400" width="400" height="400" aria-hidden="true" focusable="false">${trazos.slice(0, 11).join("")}${ojo(11)}${ojo(13)}${trazos[15]}</svg>`;
})();

/* ---------- utilidades ---------- */

export function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Texto con *palabra* → palabra clave resaltada en morado. */
export function rico(v: string): string {
  return esc(v).replace(/\*([^*]+)\*/g, '<em class="clave">$1</em>');
}

/** Solo deja pasar enlaces seguros. */
export function url(v: string, porDefecto = "#"): string {
  const s = String(v ?? "").trim();
  if (!s) return porDefecto;
  if (/^(https?:|mailto:|tel:|#|\/(?!\/))/i.test(s)) return esc(s);
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(s)) return esc(s);
  return porDefecto;
}

const img = (src: string) => url(src, "");

export function digitos(t: string): string {
  let d = String(t ?? "").replace(/\D/g, "");
  if (d.length === 10) d = "52" + d; // número mexicano sin lada internacional
  return d;
}

/** Enlace de contacto principal. Sin WhatsApp configurado, lleva a la sección de contacto. */
export function enlaceWhatsapp(c: Contenido, mensaje?: string): string {
  const n = digitos(c.contacto.whatsapp);
  if (!n) return "#contacto";
  const texto = mensaje ?? c.contacto.mensajeWhatsapp;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
}

export function enlaceInstagram(c: Contenido): string {
  const v = String(c.contacto.instagram ?? "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return `https://www.instagram.com/${v.replace(/^@/, "")}/`;
}

const externo = (href: string) => (/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "");

/* ---------- íconos (trazo propio, 24×24) ---------- */

const TRAZOS: Record<string, string> = {
  flecha: "M5 12h14M13 6l6 6-6 6",
  flechaIzq: "M19 12H5M11 6l-6 6 6 6",
  check: "M5 12.5l4.5 4.5L19 7",
  cerrar: "M6 6l12 12M18 6 6 18",
  mas: "M12 5v14M5 12h14",
  estrella: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  ojo: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  capas: "M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 17.5l10 5 10-5",
  pincel: "M14.5 4.5l5 5L10 19H5v-5zM12.5 6.5l5 5",
  mensaje: "M4 5h16v11H9l-5 4z",
  lupa: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21",
  correo: "M3 6h18v12H3zM3 7l9 6 9-6",
  camara: "M4 4h16v16H4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 7.2h.01",
  enviar: "M4 12 20 4l-6 16-3-7z",
  corazon: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  bolsa: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};

export function icono(nombre: string, clase = "icono"): string {
  const d = TRAZOS[nombre] ?? TRAZOS.estrella;
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

/* ---------- logos (SVG de marca, copiados de marca-cocow/ a public/marca/) ---------- */

export const LOGO_POR_DEFECTO = "/marca/imagotipo-horizontal-color.svg";
const ALT_LOGO = "COCOW – Agencia creativa";

/** Logo de la cabecera. Con el logo de marca, en pantallas muy angostas se usa solo el búho. */
function logoCabecera(c: Contenido): string {
  const src = c.marca.logoImagen || LOGO_POR_DEFECTO;
  if (src === LOGO_POR_DEFECTO) {
    return `<picture><source media="(max-width: 359px)" srcset="/marca/isotipo-color.svg" width="44" height="44"><img class="logo" src="${LOGO_POR_DEFECTO}" alt="${ALT_LOGO}" width="165" height="44"></picture>`;
  }
  return `<img class="logo" src="${img(src)}" alt="${ALT_LOGO}" height="44">`;
}

/* ---------- formas orgánicas decorativas ---------- */

const FORMAS = [
  "M421 63c60 45 85 135 60 211s-98 136-183 151-178-14-232-77S2 196 37 124 140 9 226 4s135 14 195 59z",
  "M398 98c41 58 61 140 25 200s-128 99-212 89S53 322 22 255 6 98 61 50 196-9 266 3s91 37 132 95z",
  "M447 172c13 82-24 177-101 220s-195 32-268-26S-14 212 18 140 129 13 212 5s222 85 235 167z",
];
function forma(clase: string, n = 0): string {
  return `<svg class="forma ${clase}" viewBox="0 0 500 450" aria-hidden="true" focusable="false"><path d="${FORMAS[n % FORMAS.length]}"/></svg>`;
}

/* ---------- piezas ---------- */

function boton(texto: string, href: string, variante = "primario", extra = ""): string {
  return `<a class="boton boton--${variante}" href="${url(href)}"${externo(href)}${extra}><span>${esc(texto)}</span>${icono("flecha", "icono boton__flecha")}</a>`;
}

function etiquetaTipo(p: Proyecto): string {
  return p.tipo === "real"
    ? `<span class="etiqueta etiqueta--real">Proyecto real</span>`
    : `<span class="etiqueta">Concepto</span>`;
}

/** Mockup en HTML/CSS según el formato de la pieza. */
function mockup(p: Proyecto): string {
  const foto = `<img src="${img(p.portada)}" alt="" loading="lazy" decoding="async">`;
  const titular = rico(p.titularDiseno || p.nombre);
  switch (p.formato) {
    case "flyer":
      return `<span class="mock mock--flyer">${foto}<span class="mock__capa"><span class="mock__titular">${titular}</span><span class="mock__pildora">Pide hoy</span></span></span>`;
    case "landing":
      return `<span class="mock mock--landing"><span class="mock__barra"><i></i><i></i><i></i></span><span class="mock__pagina">${foto}<span class="mock__capa"><span class="mock__titular">${titular}</span><span class="mock__pildora">Apartar</span></span></span></span>`;
    case "catalogo":
      return `<span class="mock mock--catalogo"><span class="mock__cel"><span class="mock__mini">${esc(p.categoria)}</span><span class="mock__titular">${titular}</span><span class="mock__grid">${[p.portada, ...p.galeria, p.portada, ...p.galeria].slice(0, 4).map((s) => `<span><img src="${img(s)}" alt="" loading="lazy" decoding="async"></span>`).join("")}</span><span class="mock__pildora">Lo quiero</span></span></span>`;
    case "editorial":
      return `<span class="mock mock--editorial">${foto}<span class="mock__capa"><span class="mock__titular">${titular}</span></span></span>`;
    case "imagen":
      return `<span class="mock mock--imagen">${foto}</span>`;
    default:
      return `<span class="mock mock--tienda">${foto}</span>`;
  }
}

function tarjetaProyecto(p: Proyecto, copia = false): string {
  const atr = copia ? ' aria-hidden="true"' : "";
  const tab = copia ? ' tabindex="-1"' : "";
  return `<li class="pieza"${atr}>
    <button class="pieza__boton" type="button" data-proyecto="${esc(p.id)}" aria-haspopup="dialog"${tab}>
      ${mockup(p)}
      <span class="pieza__marca">${etiquetaTipo(p)}<span class="oculto">${esc(p.nombre)}</span></span>
    </button>
  </li>`;
}

function tarjetaServicio(c: Contenido, s: Servicio, i: number, n: number): string {
  const msg = `Hola COCOW, quiero información sobre ${s.nombre.toLowerCase()}.`;
  const href = enlaceWhatsapp(c, msg);
  const k = i - (n - 1) / 2;
  const num = (x: number) => String(x).padStart(2, "0");
  return `<li class="movil${i === 0 ? " es-activo" : ""}" style="--i:${i};--k:${k};--a:${Math.abs(k)}" data-movil="${i}">
    <a class="movil__marco" href="${url(href)}"${externo(href)} data-contacto>
      <span class="movil__isla" aria-hidden="true"></span>
      <span class="movil__pantalla">
        <span class="movil__estado" aria-hidden="true"><span>9:41</span><span class="movil__senal"><i></i><i></i><i></i></span></span>
        <span class="movil__barra" aria-hidden="true"><img src="/marca/favicon-app.svg" alt="" width="28" height="28" loading="lazy"><span>COCOW</span><span class="movil__cuenta">${num(i + 1)}/${num(n)}</span></span>
        <span class="movil__foto movil__pieza" style="--j:0"><img src="${img(s.imagen)}" alt="" loading="lazy" decoding="async"></span>
        <strong class="movil__nombre movil__pieza" style="--j:1">${esc(s.nombre)}</strong>
        <span class="movil__linea movil__pieza" style="--j:2">${esc(s.beneficio)}</span>
        <span class="movil__boton movil__pieza" style="--j:3">Pedir por WhatsApp ${icono("flecha")}</span>
      </span>
    </a>
    <span class="movil__aviso" aria-hidden="true">Nuevo mensaje</span>
  </li>`;
}

/* ---------- pantallas del celular (Del post al pedido) ---------- */

function pantallas(c: Contenido): string {
  const r = c.secciones.recorrido;
  const n = esc(r.negocioEjemplo || "Negocio de ejemplo");
  const ini = esc((r.negocioEjemplo || "NE").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase());
  const f = (s: string) => `<img src="${img(s)}" alt="" loading="lazy" decoding="async">`;
  return `
  <div class="pantalla pantalla--perfil" data-pantalla="0">
    <div class="app-top"><span class="avatar">${ini}</span><div><strong>${n}</strong><small>Repostería · Tuxtepec</small></div></div>
    <p class="app-bio">Pasteles por encargo. Pide con 2 días de anticipación.</p>
    <span class="app-enlace">${icono("flecha")} catálogo en el perfil</span>
    <div class="app-rejilla">${["pastel-claro", "cupcake-bengala", "cafe-capuchino", "pastel-claro", "cafe-granos", "cupcake-bengala"].map((s) => `<span>${f(`/img/stock/${s}.webp`)}</span>`).join("")}</div>
  </div>
  <div class="pantalla pantalla--post" data-pantalla="1">
    <div class="app-top"><span class="avatar">${ini}</span><div><strong>${n}</strong><small>Publicación</small></div></div>
    <div class="app-foto">${f("/img/stock/pastel-claro.webp")}</div>
    <div class="app-acciones">${icono("corazon")}${icono("mensaje")}${icono("enviar")}</div>
    <p class="app-texto"><strong>Fresas de temporada.</strong> Encárgalo para este fin de semana. Precios y tamaños en el catálogo del perfil.</p>
  </div>
  <div class="pantalla pantalla--catalogo" data-pantalla="2">
    <p class="app-titulo">${n}</p>
    <div class="app-chips"><span class="activo">Pasteles</span><span>Cupcakes</span><span>Café</span></div>
    <div class="app-productos">
      ${[["pastel-claro", "Pastel de fresas"], ["cupcake-bengala", "Caja de cupcakes"], ["cafe-capuchino", "Capuchino"], ["cafe-granos", "Café en grano"]].map(([s, t]) => `<div><span>${f(`/img/stock/${s}.webp`)}</span><small>${t}</small></div>`).join("")}
    </div>
  </div>
  <div class="pantalla pantalla--producto" data-pantalla="3">
    <div class="app-foto app-foto--alta">${f("/img/stock/pastel-claro.webp")}</div>
    <p class="app-titulo">Pastel de fresas</p>
    <div class="app-chips"><span>Chico</span><span class="activo">Mediano</span><span>Grande</span></div>
    <p class="app-precio">$350 <small>precio de ejemplo</small></p>
    <span class="app-boton">${icono("bolsa")} Pedir por WhatsApp</span>
  </div>
  <div class="pantalla pantalla--chat" data-pantalla="4">
    <div class="app-top"><span class="avatar">${ini}</span><div><strong>${n}</strong><small>en línea</small></div></div>
    <div class="app-chat">
      <p class="burbuja burbuja--yo">Hola, quiero pedir:<br>1 × Pastel de fresas (mediano)<br>Para el sábado, recojo en tienda.</p>
      <p class="burbuja">¡Claro! Te lo apartamos. ¿A nombre de quién?</p>
    </div>
    <div class="app-campo"><span>Mensaje</span>${icono("enviar")}</div>
  </div>`;
}

/* ---------- secciones ---------- */

const DESTINOS: Record<string, keyof Contenido["secciones"]> = {
  "#inicio": "hero", "#estudio": "presentacion", "#servicios": "servicios", "#trabajo": "trabajo", "#recorrido": "recorrido", "#guia": "guia",
  "#metodo": "metodo", "#beneficios": "beneficios", "#preguntas": "preguntas", "#contacto": "cta",
};
/** Quita del menú los enlaces a secciones ocultas. */
function navVisible(c: Contenido) {
  return c.nav.filter((n) => {
    const s = DESTINOS[n.destino];
    return !s || c.secciones[s]?.activa !== false;
  });
}

function cabecera(c: Contenido): string {
  const wa = enlaceWhatsapp(c);
  const enlaces = navVisible(c).map((n) => `<li><a href="${url(n.destino)}">${esc(n.texto)}</a></li>`).join("");
  return `
  <a class="saltar" href="#contenido">Saltar al contenido</a>
  <header class="cabecera" data-cabecera>
    <div class="wrap cabecera__fila">
      <a class="cabecera__logo" href="#inicio">${logoCabecera(c)}</a>
      <nav class="cabecera__nav" aria-label="Principal"><ul>${enlaces}</ul></nav>
      <a class="boton boton--primario boton--chico cabecera__cta" href="${url(wa)}"${externo(wa)} data-contacto><span>${esc(c.contacto.textoBotonHeader || "Hablemos")}</span></a>
      <button class="cabecera__menu" type="button" aria-expanded="false" aria-controls="menu-movil" data-menu-abrir><span>Menú</span><i aria-hidden="true"></i></button>
    </div>
  </header>
  <div class="menu-movil" id="menu-movil" data-menu hidden>
    <img class="menu-movil__buho" src="/marca/isotipo-color.svg" alt="" width="400" height="400" aria-hidden="true">
    <nav aria-label="Menú móvil"><ul>${enlaces}</ul></nav>
    ${boton(c.secciones.hero.ctaPrincipal || "Hablemos", wa, "primario", " data-contacto")}
  </div>`;
}

function hero(c: Contenido): string {
  const h = c.secciones.hero;
  if (!h.activa) return "";
  const wa = enlaceWhatsapp(c);
  const cinta = h.pildoras.length ? h.pildoras : c.servicios.filter((x) => x.activo).map((x) => x.nombre);
  const vuelta = cinta.map((p) => `<li>${esc(p)}</li><li class="cinta__punto" aria-hidden="true">✦</li>`).join("");
  return `
  <section class="hero" id="inicio" aria-labelledby="hero-titulo">
    ${forma("hero__forma hero__forma--a", 2)}${forma("hero__forma hero__forma--b", 1)}
    <div class="wrap hero__grid">
      <div class="hero__texto">
        <p class="hero__dato" data-hero="dato">${icono("pin")}<span>${esc(h.dato)}</span></p>
        <h1 class="hero__titulo" id="hero-titulo" data-hero="titulo">${rico(h.titulo)}</h1>
        <p class="hero__sub" data-hero="sub">${esc(h.subtitulo)}</p>
        <div class="hero__ctas" data-hero="ctas">
          ${boton(h.ctaPrincipal, wa, "primario", " data-contacto")}
          ${boton(h.ctaSecundario, "#trabajo", "fantasma")}
        </div>
      </div>
      <div class="hero__escena" aria-hidden="true">
        ${forma("hero__fondo-buho", 0)}
        ${h.tarjetas.length ? `<div class="hero__vuelo" data-vuelo>${h.tarjetas.slice(0, 6).map((s, i) => `<figure class="hero__tarjeta" style="--i:${i}"><img src="${img(s)}" alt="" decoding="async"${i > 2 ? ' loading="lazy"' : ""}></figure>`).join("")}</div>` : ""}
        ${BUHO}
        ${h.etiquetasSuperiores.length ? `<ul class="hero__stickers" data-hero="stickers">${h.etiquetasSuperiores.slice(0, 3).map((e, i) => `<li style="--i:${i}">${esc(e)}</li>`).join("")}</ul>` : ""}
      </div>
    </div>
    <div class="cinta" aria-label="Lo que hacemos">
      <ul class="cinta__pista">${vuelta}</ul>
      <ul class="cinta__pista" aria-hidden="true">${vuelta}</ul>
    </div>
  </section>`;
}

function presentacion(c: Contenido): string {
  const s = c.secciones.presentacion;
  if (!s.activa) return "";
  return `
  <section class="presentacion" id="estudio" aria-labelledby="pres-titulo">
    <div class="wrap presentacion__grid">
      <h2 class="titulo presentacion__titulo" id="pres-titulo" data-revela>${rico(s.titulo)}</h2>
      <div class="mazo" data-mazo aria-hidden="true">
        ${s.imagenes.slice(0, 6).map((src, i) => `<figure class="mazo__carta" style="--i:${i}"><img src="${img(src)}" alt="" loading="lazy" decoding="async"></figure>`).join("")}
      </div>
      <p class="presentacion__texto">${esc(s.texto)}</p>
      ${s.textoSecundario ? `<p class="presentacion__nota">${esc(s.textoSecundario)}</p>` : ""}
    </div>
  </section>`;
}

function servicios(c: Contenido): string {
  const s = c.secciones.servicios;
  const lista = c.servicios.filter((x) => x.activo);
  if (!s.activa || !lista.length) return "";
  return `
  <section class="servicios" id="servicios" aria-labelledby="serv-titulo">
    <div class="wrap">
      <h2 class="titulo servicios__titulo" id="serv-titulo" data-revela>${rico(s.titulo)}</h2>
    </div>
    <div class="moviles" data-moviles style="--n:${lista.length}">
      <ol class="moviles__lista">${lista.map((x, i) => tarjetaServicio(c, x, i, lista.length)).join("")}</ol>
      <div class="moviles__control">
        <button type="button" class="moviles__paso moviles__paso--atras" data-movil-paso="-1" aria-label="Servicio anterior">${icono("flecha")}</button>
        <div class="moviles__puntos" role="group" aria-label="Ver servicio">
          ${lista.map((x, i) => `<button type="button" class="moviles__punto" data-movil-ir="${i}" aria-pressed="${i === 0}" aria-label="${esc(x.nombre)}"><span></span></button>`).join("")}
        </div>
        <button type="button" class="moviles__paso" data-movil-paso="1" aria-label="Servicio siguiente">${icono("flecha")}</button>
      </div>
    </div>
  </section>`;
}

function trabajo(c: Contenido): string {
  const s = c.secciones.trabajo;
  const lista = c.proyectos.filter((p) => p.publicado);
  if (!s.activa || !lista.length) return "";
  const filas = [lista.filter((_, i) => i % 2 === 0), lista.filter((_, i) => i % 2 === 1)].filter((f) => f.length);
  const fila = (f: Proyecto[], n: number) => `
      <div class="reel__fila${n % 2 ? " reel__fila--inversa" : ""}" style="--dur:${Math.max(28, f.length * 7)}s">
        <ul class="reel__pista" aria-label="${n === 0 ? "Proyectos" : "Más proyectos"}">${f.map((p) => tarjetaProyecto(p)).join("")}</ul>
        <ul class="reel__pista" aria-hidden="true">${f.map((p) => tarjetaProyecto(p, true)).join("")}</ul>
      </div>`;
  return `
  <section class="trabajo" id="trabajo" aria-labelledby="trab-titulo">
    <div class="wrap trabajo__cabeza">
      <h2 class="titulo" id="trab-titulo" data-revela>${rico(s.titulo)}</h2>
      <p class="cabeza__texto">${esc(s.texto)}</p>
    </div>
    <div class="reel" data-reel>${filas.map(fila).join("")}</div>
  </section>`;
}

function recorrido(c: Contenido): string {
  const s = c.secciones.recorrido;
  if (!s.activa) return "";
  return `
  <section class="recorrido banda" id="recorrido" aria-labelledby="rec-titulo" data-recorrido>
    <div class="wrap recorrido__grid">
      <div class="recorrido__texto">
        <h2 class="titulo" id="rec-titulo" data-revela>${rico(s.titulo)}</h2>
        <p class="cabeza__texto">${esc(s.texto)}</p>
        <ol class="recorrido__pasos">
          ${s.pasos.slice(0, 5).map((p, i) => `<li><button type="button" class="paso" data-paso="${i}" aria-pressed="${i === 0}" title="${esc(p.texto)}">
            <span class="paso__num">${i + 1}</span><span class="paso__txt">${esc(p.titulo)}</span><span class="paso__barra" aria-hidden="true"></span>
          </button></li>`).join("")}
        </ol>
        ${boton(s.cta, enlaceWhatsapp(c, "Hola COCOW, quiero que mis publicaciones lleven a un catálogo con pedido por WhatsApp."), "primario", " data-contacto")}
      </div>
      <figure class="telefono-marco">
        <div class="telefono" data-telefono>
          <div class="telefono__pantalla" aria-live="polite">${pantallas(c)}</div>
        </div>
        <figcaption><span class="etiqueta">Concepto</span> Negocio ficticio, para mostrar el recorrido.</figcaption>
      </figure>
    </div>
  </section>`;
}

function guia(c: Contenido): string {
  const s = c.secciones.guia;
  if (!s.activa) return "";
  return `
  <section class="guia" id="guia" aria-labelledby="guia-titulo">
    <div class="wrap guia__grid">
      <div class="guia__texto">
        ${s.etiqueta ? `<p class="guia__etiqueta">${esc(s.etiqueta)}</p>` : ""}
        <h2 class="titulo" id="guia-titulo" data-revela>${rico(s.titulo)}</h2>
        <p class="cabeza__texto">${esc(s.texto)}</p>
        ${s.temas.length ? `<ol class="guia__temas">${s.temas.slice(0, 6).map((t, i) => `<li style="--i:${i}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(t)}</li>`).join("")}</ol>` : ""}
        ${boton(s.boton, enlaceWhatsapp(c, s.mensaje), "primario", " data-contacto")}
      </div>
      ${s.antes && s.despues ? `<figure class="guia__demo" aria-label="De una foto stock a un flyer listo">
        <div class="guia__marco">
          <img class="guia__antes" src="${img(s.antes)}" alt="La foto stock original, sin diseño" loading="lazy" decoding="async">
          <img class="guia__despues" src="${img(s.despues)}" alt="La misma foto convertida en flyer" loading="lazy" decoding="async">
          <span class="guia__linea" aria-hidden="true"></span>
          <span class="guia__chip guia__chip--antes" aria-hidden="true">Foto stock</span>
          <span class="guia__chip guia__chip--despues" aria-hidden="true">Flyer listo</span>
        </div>
        <figcaption><span class="etiqueta">Concepto</span> Negocio ficticio. Foto: Unsplash.</figcaption>
      </figure>` : ""}
    </div>
  </section>`;
}

function metodo(c: Contenido): string {
  const s = c.secciones.metodo;
  if (!s.activa) return "";
  return `
  <section class="metodo" id="metodo" aria-labelledby="met-titulo">
    <div class="wrap">
      <div class="cabeza">
        <h2 class="titulo" id="met-titulo" data-revela>${rico(s.titulo)}</h2>
        <p class="cabeza__texto">${esc(s.texto)}</p>
      </div>
      <ol class="metodo__pasos">
        ${s.pasos.map((p, i) => `<li class="metodo__paso"><span class="metodo__num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join("")}
      </ol>
    </div>
  </section>`;
}

function beneficios(c: Contenido): string {
  const s = c.secciones.beneficios;
  if (!s.activa || !s.items.length) return "";
  return `
  <section class="beneficios" id="beneficios" aria-labelledby="ben-titulo">
    <div class="wrap">
      <h2 class="titulo beneficios__titulo" id="ben-titulo" data-revela>${rico(s.titulo)}</h2>
      <ul class="beneficios__lista">
        ${s.items.map((b) => `<li class="beneficio">${icono(b.icono, "icono beneficio__icono")}<h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></li>`).join("")}
      </ul>
    </div>
  </section>`;
}

function caracteristicas(c: Contenido): string {
  const s = c.secciones.caracteristicas;
  if (!s.activa || !s.items.length) return "";
  return `
  <section class="caracteristicas" aria-labelledby="car-titulo">
    <div class="wrap caracteristicas__grid">
      ${s.imagen ? `<figure class="caracteristicas__foto"><img src="${img(s.imagen)}" alt="" loading="lazy" decoding="async"></figure>` : ""}
      <div>
        <h2 class="titulo" id="car-titulo" data-revela>${rico(s.titulo)}</h2>
        <ul class="caracteristicas__lista">${s.items.map((x) => `<li>${icono("check")}<span>${esc(x)}</span></li>`).join("")}</ul>
      </div>
    </div>
  </section>`;
}

function testimonios(c: Contenido): string {
  const s = c.secciones.testimonios;
  // Solo testimonios reales con permiso del cliente. Si no hay, la sección no existe.
  const lista = c.testimonios.filter((t) => t.permiso && t.texto.trim() && t.nombre.trim());
  if (!s.activa || !lista.length) return "";
  return `
  <section class="testimonios" aria-labelledby="test-titulo">
    <div class="wrap">
      <h2 class="titulo" id="test-titulo" data-revela>${rico(s.titulo)}</h2>
      <ul class="testimonios__lista">
        ${lista.map((t) => `<li class="testimonio"><blockquote><p>${esc(t.texto)}</p></blockquote><p class="testimonio__autor">${t.foto ? `<img src="${img(t.foto)}" alt="" width="44" height="44" loading="lazy">` : ""}<span><strong>${esc(t.nombre)}</strong>${t.negocio ? `<small>${esc(t.negocio)}</small>` : ""}</span></p></li>`).join("")}
      </ul>
    </div>
  </section>`;
}

function preguntas(c: Contenido): string {
  const s = c.secciones.preguntas;
  if (!s.activa || !c.preguntas.length) return "";
  return `
  <section class="preguntas" id="preguntas" aria-labelledby="faq-titulo">
    <div class="wrap preguntas__grid">
      <div class="cabeza cabeza--lado">
        <h2 class="titulo" id="faq-titulo" data-revela>${rico(s.titulo)}</h2>
        <p class="cabeza__texto">${esc(s.texto)}</p>
      </div>
      <div class="acordeon">
        ${c.preguntas.map((p) => `<details class="pregunta" name="faq"><summary><span>${esc(p.pregunta)}</span>${icono("mas", "icono pregunta__mas")}</summary><div class="pregunta__resp"><p>${esc(p.respuesta)}</p></div></details>`).join("")}
      </div>
    </div>
  </section>`;
}

function cta(c: Contenido): string {
  const s = c.secciones.cta;
  if (!s.activa) return "";
  const ig = enlaceInstagram(c);
  const hayWa = !!digitos(c.contacto.whatsapp);
  const alternos = [
    ig ? `<li><a href="${url(ig)}"${externo(ig)}>${icono("camara")}<span>Instagram</span></a></li>` : "",
    c.contacto.correo ? `<li><a href="mailto:${esc(c.contacto.correo)}">${icono("correo")}<span>${esc(c.contacto.correo)}</span></a></li>` : "",
  ].join("");
  return `
  <section class="cta banda" id="contacto" aria-labelledby="cta-titulo">
    ${forma("cta__forma cta__forma--a", 1)}${forma("cta__forma cta__forma--b", 2)}
    <div class="wrap cta__cuerpo">
      <img class="cta__logo" src="/marca/imagotipo-horizontal-negativo.svg" alt="COCOW – Agencia creativa" width="240" height="64" loading="lazy">
      <h2 class="titulo titulo--grande" id="cta-titulo" data-revela>${rico(s.titulo)}</h2>
      <p class="cta__texto">${esc(s.texto)}</p>
      <form class="barra" data-barra novalidate>
        <label class="oculto" for="barra-idea">Cuéntanos qué necesitas</label>
        <input id="barra-idea" name="idea" type="text" maxlength="300" autocomplete="off" placeholder="${esc(s.placeholder)}">
        <button class="boton boton--primario" type="submit"><span>${esc(s.boton)}</span>${icono("flecha", "icono boton__flecha")}</button>
      </form>
      <p class="barra__nota" data-barra-nota>${hayWa ? "Se abre WhatsApp con tu mensaje listo. No guardamos lo que escribes." : (alternos ? "Escríbenos por los canales de abajo." : "Estamos terminando de configurar nuestros canales de contacto.")}</p>
      ${alternos ? `<ul class="cta__alternos">${alternos}</ul>` : ""}
    </div>
  </section>`;
}

function pie(c: Contenido): string {
  const ig = enlaceInstagram(c);
  const wa = enlaceWhatsapp(c);
  const contacto = [
    digitos(c.contacto.whatsapp) ? `<li><a href="${url(wa)}"${externo(wa)}>WhatsApp</a></li>` : "",
    ig ? `<li><a href="${url(ig)}"${externo(ig)}>Instagram</a></li>` : "",
    c.contacto.correo ? `<li><a href="mailto:${esc(c.contacto.correo)}">${esc(c.contacto.correo)}</a></li>` : "",
  ].join("") || `<li>Canales en configuración</li>`;
  return `
  <footer class="pie">
    <div class="wrap pie__fila">
      <a class="pie__logo" href="#inicio"><img src="/marca/isologo-color.svg" alt="COCOW – Agencia creativa, volver al inicio" width="96" height="96" loading="lazy"></a>
      <p class="pie__desc">${esc(c.marca.descripcion)}</p>
      <ul class="pie__contacto">${contacto}<li>${esc(c.marca.ubicacion)}</li></ul>
    </div>
    <div class="wrap pie__legal">
      <p>© <span data-anio>${new Date().getFullYear()}</span> ${esc(c.marca.nombreCompleto)}. ${esc(c.legal.derechos)}</p>
      <button type="button" class="enlace" data-abrir-aviso>Aviso de privacidad</button>
      ${c.creditos ? `<p class="pie__creditos">${esc(c.creditos)}</p>` : ""}
    </div>
  </footer>
  <dialog class="dialogo" id="aviso" aria-labelledby="aviso-titulo">
    <div class="dialogo__caja">
      <h2 id="aviso-titulo">Aviso de privacidad</h2>
      <p>${esc(c.legal.avisoPrivacidad)}</p>
      <form method="dialog"><button class="boton boton--primario boton--chico" type="submit"><span>Cerrar</span></button></form>
    </div>
  </dialog>
  <dialog class="visor" id="visor" aria-labelledby="visor-titulo" data-visor>
    <div class="visor__caja">
      <button type="button" class="boton-icono visor__cerrar" data-visor-cerrar aria-label="Cerrar">${icono("cerrar")}</button>
      <div class="visor__media" data-visor-media></div>
      <div class="visor__info">
        <p data-visor-tipo></p>
        <h2 id="visor-titulo" data-visor-titulo></h2>
        <p class="visor__cat" data-visor-cat></p>
        <p data-visor-desc></p>
        <div class="visor__nav">
          <button type="button" class="boton-icono" data-visor-mover="-1" aria-label="Proyecto anterior">${icono("flechaIzq")}</button>
          <button type="button" class="boton-icono" data-visor-mover="1" aria-label="Proyecto siguiente">${icono("flecha")}</button>
        </div>
        ${boton("Quiero algo así", enlaceWhatsapp(c, "Hola COCOW, vi sus conceptos y quiero algo así para mi negocio."), "primario", " data-contacto data-visor-cta")}
      </div>
    </div>
  </dialog>
  <script type="application/json" id="datos-visor">${datosVisor(c)}</script>`;
}

/* ---------- página completa ---------- */

export function render(c: Contenido): string {
  return [
    cabecera(c),
    `<main id="contenido">`,
    // Landing corta: hero → trabajo → servicios → del post al pedido → contacto.
    // Las demás secciones siguen disponibles en /admin (desactivadas por defecto).
    hero(c), trabajo(c), servicios(c), recorrido(c), guia(c), presentacion(c), metodo(c),
    beneficios(c), caracteristicas(c), testimonios(c), preguntas(c), cta(c),
    `</main>`,
    pie(c),
  ].join("");
}

/** Colores editables desde el panel: sobrescriben los tokens de marca (--cocow-*). */
export function temaCSS(c: Contenido): string {
  const hex = (v: string | undefined, d: string) => (/^#[0-9a-f]{6}$/i.test(v ?? "") ? v : d);
  const t = c.tema;
  return `html:root{--cocow-naranja:${hex(t.acento, "#FF7A1A")};--cocow-morado:${hex(t.acento2, "#5B2A86")};--cocow-crema:${hex(t.fondo, "#FFF6E9")};--cocow-carbon:${hex(t.texto, "#1F1B24")}}`;
}

/** Datos de proyectos para el visor (se incrustan como JSON en la página). */
export function datosVisor(c: Contenido): string {
  const lista = c.proyectos.filter((p) => p.publicado).map((p) => ({
    id: p.id, nombre: p.nombre, categoria: p.categoria, descripcion: p.descripcion, tipo: p.tipo,
    imagenes: [p.portada, ...p.galeria].filter(Boolean),
  }));
  return JSON.stringify(lista).replace(/</g, "\\u003c");
}
