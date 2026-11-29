// Panel /admin: editor de contenido guiado por un esquema de campos.
// Guarda el borrador en localStorage en cada cambio, muestra la vista previa en vivo
// y publica en este navegador. Exporta/importa JSON para llevar los cambios al sitio real.
import base from "../data/contenido.json";
import type { Contenido } from "../lib/tipos";
import { esc, digitos } from "../lib/render";
import { almacen, completar } from "../lib/almacen";

const BASE = base as unknown as Contenido;
const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/* ---------- estado ---------- */

let estado: Contenido = completar(BASE, almacen.leerBorrador() ?? almacen.leerPublicado() ?? BASE);
let pestana = location.hash.slice(1) || "inicio";

/* ---------- rutas tipo "secciones.hero.titulo" o "proyectos.3.galeria.0" ---------- */

function leer(ruta: string): any {
  return ruta.split(".").reduce((o: any, k) => (o == null ? o : o[k]), estado);
}
function escribir(ruta: string, valor: unknown) {
  const partes = ruta.split(".");
  const ultimo = partes.pop()!;
  const padre = partes.reduce((o: any, k) => o[k], estado);
  padre[ultimo] = valor;
}

/* ---------- esquema ---------- */

type Campo =
  | { t: "texto" | "area" | "imagen" | "color" | "url"; r: string; e: string; ayuda?: string; max?: number; ph?: string }
  | { t: "interruptor"; r: string; e: string; ayuda?: string }
  | { t: "lineas"; r: string; e: string; ayuda?: string }
  | { t: "imagenes"; r: string; e: string; ayuda?: string }
  | { t: "opciones"; r: string; e: string; opciones: [string, string][]; ayuda?: string }
  | { t: "coleccion"; r: string; e: string; titulo: (x: any, i: number) => string; campos: Campo[]; nuevo: () => any; ayuda?: string; max?: number }
  | { t: "nota"; html: string };

const rico = "Escribe una palabra entre asteriscos para mostrarla en itálica: *ejemplo*.";
const activa = (s: string): Campo => ({ t: "interruptor", r: `secciones.${s}.activa`, e: "Mostrar esta sección en el sitio" });
const titulo = (s: string): Campo => ({ t: "texto", r: `secciones.${s}.titulo`, e: "Título", ayuda: rico });
const pasos = (s: string, e = "Pasos"): Campo => ({
  t: "coleccion", r: `secciones.${s}.pasos`, e, titulo: (x) => x.titulo || "Paso sin título",
  campos: [{ t: "texto", r: "titulo", e: "Título" }, { t: "area", r: "texto", e: "Texto" }],
  nuevo: () => ({ titulo: "Nuevo paso", texto: "" }),
});
const ICONOS: [string, string][] = [["estrella", "Estrella"], ["ojo", "Ojo"], ["capas", "Capas"], ["pincel", "Pincel"], ["mensaje", "Mensaje"], ["lupa", "Lupa"], ["check", "Palomita"]];

const PESTANAS: { id: string; nombre: string; grupo?: string; campos: Campo[] }[] = [
  { id: "inicio", nombre: "Resumen", campos: [] },
  {
    id: "marca", nombre: "Marca y contacto", grupo: "General", campos: [
      { t: "texto", r: "marca.nombreCompleto", e: "Nombre completo" },
      { t: "area", r: "marca.descripcion", e: "Descripción (pie de página y buscadores)", max: 200 },
      { t: "texto", r: "marca.ubicacion", e: "Ubicación" },
      { t: "imagen", r: "marca.logoImagen", e: "Logotipo", ayuda: "Por defecto: imagotipo horizontal de COCOW (/marca/imagotipo-horizontal-color.svg). Puedes reemplazarlo por un SVG o PNG con fondo transparente pensado para fondo crema. Vacío = imagotipo por defecto." },
      { t: "nota", html: "<h3>Contacto</h3><p>Mientras estos campos estén vacíos, los botones llevan a la sección de contacto y el sitio no se indexa en buscadores.</p>" },
      { t: "texto", r: "contacto.whatsapp", e: "WhatsApp", ph: "Ej.: 287 123 4567", ayuda: "10 dígitos. Se agrega +52 automáticamente." },
      { t: "area", r: "contacto.mensajeWhatsapp", e: "Mensaje inicial de WhatsApp" },
      { t: "texto", r: "contacto.instagram", e: "Instagram", ph: "@cocow.studio o https://instagram.com/…" },
      { t: "texto", r: "contacto.correo", e: "Correo", ph: "hola@…" },
      { t: "texto", r: "contacto.textoBotonHeader", e: "Texto del botón de la cabecera" },
      {
        t: "coleccion", r: "nav", e: "Menú de navegación", titulo: (x) => x.texto || "Enlace", max: 7,
        campos: [{ t: "texto", r: "texto", e: "Texto" }, { t: "opciones", r: "destino", e: "Lleva a", opciones: [["#servicios", "Servicios"], ["#trabajo", "Trabajo"], ["#recorrido", "Del post al pedido"], ["#guia", "Guía con IA"], ["#metodo", "Método"], ["#beneficios", "Beneficios"], ["#preguntas", "Preguntas"], ["#contacto", "Contacto"]] }],
        nuevo: () => ({ texto: "Contacto", destino: "#contacto" }),
      },
    ],
  },
  {
    id: "colores", nombre: "Colores", grupo: "General", campos: [
      { t: "color", r: "tema.acento", e: "Naranja (botones principales, iconos y formas)", ayuda: "El texto de los botones naranjas va en el color de texto, no en blanco." },
      { t: "color", r: "tema.acento2", e: "Morado (bandas y palabras clave)", ayuda: "Fondo de las dos bandas de contraste, palabras destacadas, enlaces y estados activos." },
      { t: "color", r: "tema.fondo", e: "Fondo (crema)" },
      { t: "color", r: "tema.texto", e: "Texto (carbón)" },
      { t: "nota", html: '<div data-contraste></div>' },
    ],
  },
  {
    id: "hero", nombre: "Portada", grupo: "Secciones", campos: [
      activa("hero"), titulo("hero"),
      { t: "area", r: "secciones.hero.subtitulo", e: "Subtítulo" },
      { t: "texto", r: "secciones.hero.ctaPrincipal", e: "Botón principal (abre WhatsApp)" },
      { t: "texto", r: "secciones.hero.ctaSecundario", e: "Botón secundario (lleva a Servicios)" },
      { t: "texto", r: "secciones.hero.dato", e: "Texto pequeño superior izquierdo" },
      { t: "lineas", r: "secciones.hero.etiquetasSuperiores", e: "Etiquetas alrededor del búho", ayuda: "Una por línea; se muestran las 3 primeras (solo en pantallas grandes)." },
      { t: "lineas", r: "secciones.hero.pildoras", e: "Píldoras bajo los botones", ayuda: "Una por línea." },
      { t: "imagenes", r: "secciones.hero.tarjetas", e: "Tarjetas que rotan junto al búho", ayuda: "Hasta 6." },
    ],
  },
  {
    id: "presentacion", nombre: "Presentación", grupo: "Secciones", campos: [
      activa("presentacion"), titulo("presentacion"),
      { t: "area", r: "secciones.presentacion.texto", e: "Texto principal" },
      { t: "area", r: "secciones.presentacion.textoSecundario", e: "Texto secundario" },
      { t: "imagenes", r: "secciones.presentacion.imagenes", e: "Imágenes del mazo", ayuda: "Hasta 6." },
    ],
  },
  {
    id: "servicios", nombre: "Servicios", grupo: "Secciones", campos: [
      activa("servicios"), titulo("servicios"),
      { t: "area", r: "secciones.servicios.texto", e: "Texto" },
      {
        t: "coleccion", r: "servicios", e: "Servicios", titulo: (x) => (x.activo ? "" : "(oculto) ") + (x.nombre || "Servicio"),
        campos: [
          { t: "interruptor", r: "activo", e: "Mostrar" },
          { t: "texto", r: "nombre", e: "Nombre" },
          { t: "area", r: "descripcion", e: "Descripción" },
          { t: "area", r: "beneficio", e: "Beneficio principal" },
          { t: "lineas", r: "incluye", e: "Incluye", ayuda: "Uno por línea." },
          { t: "imagen", r: "imagen", e: "Imagen" },
          { t: "texto", r: "boton", e: "Texto del botón" },
        ],
        nuevo: () => ({ id: "s" + Date.now(), activo: true, nombre: "Nuevo servicio", descripcion: "", beneficio: "", incluye: [], imagen: "", boton: "Pedir información" }),
      },
    ],
  },
  {
    id: "trabajo", nombre: "Proyectos", grupo: "Secciones", campos: [
      activa("trabajo"), titulo("trabajo"),
      { t: "area", r: "secciones.trabajo.texto", e: "Texto" },
      { t: "lineas", r: "secciones.trabajo.filtros", e: "Categorías (filtros)", ayuda: "Una por línea. Solo aparecen las que tengan proyectos publicados." },
      {
        t: "coleccion", r: "proyectos", e: "Proyectos", titulo: (x) => `${x.publicado ? "" : "(borrador) "}${x.nombre || "Proyecto"} · ${x.tipo === "real" ? "Real" : "Concepto"}`,
        ayuda: "Marca como «Real» solo un trabajo hecho para un cliente que dio permiso de mostrarlo.",
        campos: [
          { t: "interruptor", r: "publicado", e: "Publicado" },
          { t: "opciones", r: "tipo", e: "Tipo", opciones: [["concepto", "Concepto / demostración"], ["real", "Proyecto real (con permiso del cliente)"]] },
          { t: "texto", r: "nombre", e: "Nombre" },
          { t: "texto", r: "categoria", e: "Categoría", ayuda: "Debe coincidir con una de las categorías de arriba." },
          { t: "opciones", r: "formato", e: "Cómo se muestra", opciones: [["flyer", "Flyer"], ["landing", "Página web"], ["catalogo", "Catálogo en celular"], ["editorial", "Campaña"], ["tienda", "Foto"], ["imagen", "Pieza tal cual (flyer, post o captura de página)"]] },
          { t: "texto", r: "titularDiseno", e: "Titular dentro del diseño", ayuda: rico },
          { t: "area", r: "descripcion", e: "Descripción" },
          { t: "imagen", r: "portada", e: "Portada" },
          { t: "imagenes", r: "galeria", e: "Galería" },
        ],
        nuevo: () => ({ id: "p" + Date.now(), publicado: false, tipo: "concepto", nombre: "Nuevo proyecto", categoria: "Flyers", formato: "flyer", titularDiseno: "", descripcion: "", portada: "", galeria: [] }),
      },
    ],
  },
  {
    id: "recorrido", nombre: "Del post al pedido", grupo: "Secciones", campos: [
      activa("recorrido"), titulo("recorrido"),
      { t: "area", r: "secciones.recorrido.texto", e: "Texto" },
      { t: "texto", r: "secciones.recorrido.cta", e: "Texto del botón" },
      { t: "texto", r: "secciones.recorrido.negocioEjemplo", e: "Nombre del negocio ficticio del celular" },
      { t: "nota", html: "<p>Las cinco pantallas del celular son un mockup fijo; aquí cambias los textos de los pasos (se usan los primeros 5).</p>" },
      pasos("recorrido"),
    ],
  },
  {
    id: "guia", nombre: "Guía con IA", grupo: "Secciones", campos: [
      { t: "nota", html: "<p>La guía aún no existe: muéstrala como «Próximamente» y no pongas precios ni fechas hasta tenerlos.</p>" },
      activa("guia"),
      { t: "texto", r: "secciones.guia.etiqueta", e: "Etiqueta" },
      titulo("guia"),
      { t: "area", r: "secciones.guia.texto", e: "Texto" },
      { t: "lineas", r: "secciones.guia.temas", e: "Lo que incluirá", ayuda: "Uno por línea (máximo 6)." },
      { t: "texto", r: "secciones.guia.boton", e: "Texto del botón" },
      { t: "area", r: "secciones.guia.mensaje", e: "Mensaje de WhatsApp" },
      { t: "imagen", r: "secciones.guia.antes", e: "Imagen «antes» (foto sin diseño)" },
      { t: "imagen", r: "secciones.guia.despues", e: "Imagen «después» (el flyer)" },
    ],
  },
  { id: "metodo", nombre: "Método", grupo: "Secciones", campos: [activa("metodo"), titulo("metodo"), { t: "area", r: "secciones.metodo.texto", e: "Texto" }, pasos("metodo")] },
  {
    id: "beneficios", nombre: "Beneficios", grupo: "Secciones", campos: [
      activa("beneficios"), titulo("beneficios"),
      {
        t: "coleccion", r: "secciones.beneficios.items", e: "Beneficios", titulo: (x) => x.titulo || "Beneficio",
        campos: [{ t: "texto", r: "titulo", e: "Título" }, { t: "area", r: "texto", e: "Texto" }, { t: "opciones", r: "icono", e: "Ícono", opciones: ICONOS }],
        nuevo: () => ({ titulo: "Nuevo beneficio", texto: "", icono: "estrella" }),
      },
      { t: "nota", html: "<h3>Características</h3>" },
      activa("caracteristicas"), titulo("caracteristicas"),
      { t: "imagen", r: "secciones.caracteristicas.imagen", e: "Imagen" },
      { t: "lineas", r: "secciones.caracteristicas.items", e: "Lista", ayuda: "Una por línea." },
    ],
  },
  {
    id: "testimonios", nombre: "Testimonios", grupo: "Secciones", campos: [
      { t: "nota", html: "<p><strong>Solo testimonios reales.</strong> La sección aparece únicamente cuando hay al menos un testimonio con nombre, texto y permiso marcado. Nunca inventes testimonios.</p>" },
      activa("testimonios"), titulo("testimonios"),
      {
        t: "coleccion", r: "testimonios", e: "Testimonios", titulo: (x) => (x.permiso ? "" : "(sin permiso) ") + (x.nombre || "Testimonio"),
        campos: [
          { t: "interruptor", r: "permiso", e: "Tengo permiso del cliente para publicarlo" },
          { t: "texto", r: "nombre", e: "Nombre" },
          { t: "texto", r: "negocio", e: "Negocio" },
          { t: "area", r: "texto", e: "Testimonio (palabras del cliente)" },
          { t: "imagen", r: "foto", e: "Foto (opcional)" },
        ],
        nuevo: () => ({ nombre: "", negocio: "", texto: "", foto: "", permiso: false }),
      },
    ],
  },
  {
    id: "preguntas", nombre: "Preguntas", grupo: "Secciones", campos: [
      activa("preguntas"), titulo("preguntas"),
      { t: "texto", r: "secciones.preguntas.texto", e: "Texto" },
      {
        t: "coleccion", r: "preguntas", e: "Preguntas", titulo: (x) => x.pregunta || "Pregunta",
        campos: [{ t: "texto", r: "pregunta", e: "Pregunta" }, { t: "area", r: "respuesta", e: "Respuesta" }],
        nuevo: () => ({ pregunta: "Nueva pregunta", respuesta: "" }),
      },
    ],
  },
  {
    id: "cta", nombre: "Contacto final", grupo: "Secciones", campos: [
      activa("cta"), titulo("cta"),
      { t: "area", r: "secciones.cta.texto", e: "Texto" },
      { t: "texto", r: "secciones.cta.boton", e: "Texto del botón" },
      { t: "texto", r: "secciones.cta.placeholder", e: "Ejemplo dentro del campo" },
    ],
  },
  {
    id: "legal", nombre: "Pie y aviso legal", grupo: "Secciones", campos: [
      { t: "area", r: "legal.avisoPrivacidad", e: "Aviso de privacidad", ayuda: "Revisa el texto final con quien te asesore en protección de datos (LFPDPPP)." },
      { t: "texto", r: "legal.derechos", e: "Derechos reservados" },
      { t: "texto", r: "creditos", e: "Créditos de fotografías" },
    ],
  },
];

/* ---------- DOM ---------- */

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const panel = $(".panel");
const editor = $("[data-editor]");
const nav = $("[data-pestanas]");
const iframe = $<HTMLIFrameElement>("[data-iframe]");
const estadoEl = $("[data-estado]");
const biblioteca: string[] = JSON.parse(panel.dataset.biblioteca || "[]");

let unico = 0;
const idCampo = () => `c${++unico}`;

function ayuda(t?: string) {
  return t ? `<p class="ayuda">${esc(t)}</p>` : "";
}

function campoHTML(c: Campo, prefijo = ""): string {
  if (c.t === "nota") return `<div class="nota">${c.html}</div>`;
  const ruta = prefijo + c.r;
  const v = leer(ruta);
  const id = idCampo();
  switch (c.t) {
    case "texto":
    case "url":
      return `<div class="campo"><label for="${id}">${esc(c.e)}</label><input id="${id}" type="text" data-ruta="${ruta}" value="${esc(v ?? "")}"${c.ph ? ` placeholder="${esc(c.ph)}"` : ""}${c.max ? ` maxlength="${c.max}"` : ""}>${ayuda(c.ayuda)}</div>`;
    case "area":
      return `<div class="campo"><label for="${id}">${esc(c.e)}</label><textarea id="${id}" rows="3" data-ruta="${ruta}"${c.max ? ` maxlength="${c.max}"` : ""}>${esc(v ?? "")}</textarea>${ayuda(c.ayuda)}</div>`;
    case "color":
      return `<div class="campo campo--color"><label for="${id}">${esc(c.e)}</label><div class="color"><input id="${id}" type="color" data-ruta="${ruta}" value="${esc(v)}"><input type="text" data-ruta="${ruta}" value="${esc(v)}" aria-label="${esc(c.e)} en hexadecimal" pattern="#[0-9a-fA-F]{6}" maxlength="7"></div>${ayuda(c.ayuda)}</div>`;
    case "interruptor":
      return `<div class="campo campo--interruptor"><label class="interruptor"><input type="checkbox" data-ruta="${ruta}" data-tipo="bool"${v ? " checked" : ""}><span aria-hidden="true"></span>${esc(c.e)}</label>${ayuda(c.ayuda)}</div>`;
    case "lineas":
      return `<div class="campo"><label for="${id}">${esc(c.e)}</label><textarea id="${id}" rows="${Math.max(3, (v?.length ?? 0) + 1)}" data-ruta="${ruta}" data-tipo="lineas">${esc((v ?? []).join("\n"))}</textarea>${ayuda(c.ayuda)}</div>`;
    case "opciones":
      return `<div class="campo"><label for="${id}">${esc(c.e)}</label><select id="${id}" data-ruta="${ruta}">${c.opciones.map(([val, txt]) => `<option value="${esc(val)}"${val === v ? " selected" : ""}>${esc(txt)}</option>`).join("")}${c.opciones.some(([val]) => val === v) ? "" : `<option value="${esc(v)}" selected>${esc(v)}</option>`}</select>${ayuda(c.ayuda)}</div>`;
    case "imagen":
      return `<div class="campo"><span class="etq" id="${id}">${esc(c.e)}</span>${imagenHTML(ruta, v, id)}${ayuda(c.ayuda)}</div>`;
    case "imagenes": {
      const lista: string[] = v ?? [];
      return `<fieldset class="campo grupo-imagenes"><legend>${esc(c.e)}</legend>${ayuda(c.ayuda)}
        ${lista.map((src, i) => `<div class="grupo-imagenes__item">${imagenHTML(`${ruta}.${i}`, src, id)}<button type="button" class="btn-mini peligro" data-accion="quitar-imagen" data-ruta="${ruta}" data-i="${i}">Quitar</button></div>`).join("")}
        <button type="button" class="btn btn--fantasma btn--chico" data-accion="agregar-imagen" data-ruta="${ruta}">Agregar imagen</button></fieldset>`;
    }
    case "coleccion": {
      const lista: any[] = v ?? [];
      const lleno = c.max != null && lista.length >= c.max;
      return `<fieldset class="coleccion"><legend>${esc(c.e)} <span class="cuenta">${lista.length}</span></legend>${ayuda(c.ayuda)}
        ${lista.map((item, i) => `<details class="item" data-item="${ruta}.${i}">
          <summary><span class="item__titulo">${esc(c.titulo(item, i))}</span>
            <span class="item__acciones">
              <button type="button" class="btn-mini" data-accion="subir" data-ruta="${ruta}" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Subir">↑</button>
              <button type="button" class="btn-mini" data-accion="bajar" data-ruta="${ruta}" data-i="${i}" ${i === lista.length - 1 ? "disabled" : ""} aria-label="Bajar">↓</button>
              <button type="button" class="btn-mini" data-accion="duplicar" data-ruta="${ruta}" data-i="${i}">Duplicar</button>
              <button type="button" class="btn-mini peligro" data-accion="eliminar" data-ruta="${ruta}" data-i="${i}">Eliminar</button>
            </span></summary>
          <div class="item__campos">${c.campos.map((sub) => campoHTML(sub, `${ruta}.${i}.`)).join("")}</div>
        </details>`).join("")}
        <button type="button" class="btn btn--fantasma btn--chico" data-accion="agregar" data-ruta="${ruta}" ${lleno ? "disabled" : ""}>Agregar</button>
      </fieldset>`;
    }
  }
}

function imagenHTML(ruta: string, v: string, etiqueta: string): string {
  const pesado = v?.startsWith("data:") ? `<span class="peso">subida · ${Math.round((v.length * 0.75) / 1024)} KB</span>` : "";
  return `<div class="imagen" data-imagen="${ruta}">
    <span class="imagen__mini">${v ? `<img src="${esc(v)}" alt="">` : "Sin imagen"}</span>
    <div class="imagen__controles">
      <select data-ruta="${ruta}" aria-labelledby="${etiqueta}" aria-label="Elegir de la biblioteca">
        <option value="">— Elegir de la biblioteca —</option>
        ${biblioteca.map((s) => `<option value="${esc(s)}"${s === v ? " selected" : ""}>${esc(s.split("/").pop()!.replace(/\.\w+$/, ""))}</option>`).join("")}
      </select>
      <div class="imagen__fila">
        <button type="button" class="btn btn--fantasma btn--chico" data-accion="subir-imagen" data-ruta="${ruta}">Subir desde tu equipo</button>
        ${v ? `<button type="button" class="btn-mini peligro" data-accion="vaciar-imagen" data-ruta="${ruta}">Quitar</button>` : ""}
        ${pesado}
      </div>
    </div>
  </div>`;
}

/* ---------- pestaña «Resumen» ---------- */

function resumenHTML(): string {
  const c = estado;
  const pendientes: string[] = [];
  if (!digitos(c.contacto.whatsapp)) pendientes.push("Número de WhatsApp (los botones principales llevan a la sección de contacto mientras tanto).");
  if (!c.contacto.instagram) pendientes.push("Cuenta de Instagram.");
  if (!c.contacto.correo) pendientes.push("Correo de contacto.");
  if (/pendiente/i.test(c.legal.avisoPrivacidad)) pendientes.push("Texto definitivo del aviso de privacidad.");
  const reales = c.testimonios.filter((t) => t.permiso).length;
  const pub = almacen.leerPublicado();
  const kb = Math.round(almacen.uso() / 1024);
  return `<div class="resumen">
    <h1>Hola. Aquí editas el sitio de COCOW.</h1>
    <p class="intro">Elige una sección a la izquierda. Cada cambio se guarda solo como <b>borrador</b> en este navegador y se ve al momento en la vista previa.</p>
    <ol class="flujo">
      <li><b>Edita</b> textos, imágenes, servicios y proyectos.</li>
      <li><b>Publicar en este navegador</b> para ver el sitio con tus cambios en <a href="/" target="_blank" rel="noopener">la página principal</a>.</li>
      <li><b>Datos → Exportar JSON</b> y reemplaza <code>src/data/contenido.json</code> en el proyecto; al compilar y subir el sitio, todos verán los cambios.</li>
    </ol>
    <div class="tarjetas">
      <div class="tarjeta"><span>Servicios visibles</span><strong>${c.servicios.filter((s) => s.activo).length} de ${c.servicios.length}</strong></div>
      <div class="tarjeta"><span>Proyectos publicados</span><strong>${c.proyectos.filter((p) => p.publicado).length} de ${c.proyectos.length}</strong></div>
      <div class="tarjeta"><span>Testimonios con permiso</span><strong>${reales}</strong></div>
      <div class="tarjeta"><span>Espacio usado en este navegador</span><strong>${kb} KB <small>de ~5 MB</small></strong></div>
    </div>
    ${pendientes.length ? `<div class="pendientes"><h2>Falta por definir</h2><ul>${pendientes.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>` : `<p class="ok">Todo listo: hay datos de contacto, logotipo y aviso de privacidad.</p>`}
    <p class="ayuda">Última publicación en este navegador: ${pub ? "sí hay contenido publicado" : "todavía no has publicado; el sitio muestra el contenido original"}.</p>
  </div>`;
}

/* ---------- contraste ---------- */

function luminancia(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function contraste(a: string, b: string) {
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return 0;
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
function pintarContraste() {
  const caja = editor.querySelector("[data-contraste]");
  if (!caja) return;
  const filas = [
    ["Texto sobre fondo", contraste(estado.tema.texto, estado.tema.fondo)],
    ["Texto del botón sobre naranja", contraste(estado.tema.texto, estado.tema.acento)],
    ["Palabras clave moradas sobre fondo", contraste(estado.tema.acento2, estado.tema.fondo)],
    ["Fondo (crema) sobre banda morada", contraste(estado.tema.fondo, estado.tema.acento2)],
  ] as const;
  caja.innerHTML = `<h3>Contraste</h3><ul class="contraste">${filas.map(([n, r]) => `<li class="${r >= 4.5 ? "bien" : "mal"}"><span>${n}</span><strong>${r.toFixed(1)}:1</strong><em>${r >= 4.5 ? "Legible (AA)" : "Poco legible: necesita al menos 4.5:1"}</em></li>`).join("")}</ul>
    <button type="button" class="btn btn--fantasma btn--chico" data-accion="colores-originales">Volver a los colores originales</button>`;
}

/* ---------- pintar ---------- */

function pintarNav() {
  let grupo = "";
  nav.innerHTML = PESTANAS.map((p) => {
    const cab = p.grupo && p.grupo !== grupo ? `<p class="pestanas__grupo">${(grupo = p.grupo)}</p>` : "";
    return `${cab}<a href="#${p.id}" ${p.id === pestana ? 'aria-current="page"' : ""}>${esc(p.nombre)}</a>`;
  }).join("");
}

function pintarEditor(conservarAbiertos = true) {
  const abiertos = conservarAbiertos ? new Set([...editor.querySelectorAll<HTMLDetailsElement>("details.item[open]")].map((d) => d.dataset.item)) : new Set<string>();
  const scroll = editor.scrollTop;
  const p = PESTANAS.find((x) => x.id === pestana) ?? PESTANAS[0];
  editor.innerHTML = p.id === "inicio" ? resumenHTML() : `<h1>${esc(p.nombre)}</h1>${p.campos.map((c) => campoHTML(c)).join("")}`;
  editor.querySelectorAll<HTMLDetailsElement>("details.item").forEach((d) => { if (abiertos.has(d.dataset.item)) d.open = true; });
  editor.scrollTop = scroll;
  pintarContraste();
}

/* ---------- guardado, vista previa y estado ---------- */

let tGuardar = 0;
let tVista = 0;
function cambio() {
  clearTimeout(tGuardar);
  clearTimeout(tVista);
  tVista = window.setTimeout(enviarVista, 200);
  tGuardar = window.setTimeout(() => {
    const r = almacen.guardarBorrador(estado);
    if (!r.ok) return avisar(r.error, true);
    actualizarEstado();
  }, 350);
}

function enviarVista() {
  iframe.contentWindow?.postMessage({ tipo: "cocow:vista", contenido: estado }, location.origin);
}

function actualizarEstado(mensaje?: string) {
  if (mensaje) { estadoEl.textContent = mensaje; estadoEl.className = "estado estado--ok"; return; }
  const pub = almacen.leerPublicado();
  const igual = JSON.stringify(pub ?? BASE) === JSON.stringify(estado);
  estadoEl.textContent = igual ? "Sin cambios pendientes" : "Borrador guardado · sin publicar";
  estadoEl.className = "estado" + (igual ? "" : " estado--pendiente");
}

let tAviso = 0;
function avisar(texto: string, error = false) {
  estadoEl.textContent = texto;
  estadoEl.className = "estado " + (error ? "estado--error" : "estado--ok");
  clearTimeout(tAviso);
  tAviso = window.setTimeout(() => actualizarEstado(), 4000);
}

window.addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data?.tipo === "cocow:lista") enviarVista();
});

/* ---------- edición ---------- */

editor.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  const ruta = el.dataset.ruta;
  if (!ruta) return;
  let valor: unknown = el.value;
  if (el.dataset.tipo === "bool") valor = el.checked;
  else if (el.dataset.tipo === "lineas") valor = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
  else if (el.type === "color" || (el.pattern && ruta.startsWith("tema."))) {
    if (!/^#[0-9a-f]{6}$/i.test(el.value)) return;
    editor.querySelectorAll<HTMLInputElement>(`[data-ruta="${ruta}"]`).forEach((x) => x !== el && (x.value = el.value));
  }
  escribir(ruta, valor);
  if (ruta.startsWith("tema.")) pintarContraste();
  // los títulos de los elementos de una colección se actualizan sin repintar todo
  const item = el.closest<HTMLDetailsElement>("details.item");
  if (item && (el.tagName === "SELECT" || el.type === "checkbox" || /\.(nombre|titulo|pregunta|texto|tipo|publicado|activo|permiso)$/.test(ruta))) {
    const pest = PESTANAS.find((x) => x.id === pestana);
    const col = pest?.campos.find((c): c is Extract<Campo, { t: "coleccion" }> => c.t === "coleccion" && item.dataset.item!.startsWith(c.r + "."));
    if (col) {
      const i = Number(item.dataset.item!.slice(col.r.length + 1));
      item.querySelector(".item__titulo")!.textContent = col.titulo(leer(item.dataset.item!), i);
    }
  }
  // al elegir una imagen de la biblioteca, se actualiza la miniatura
  if (el.tagName === "SELECT" && el.closest("[data-imagen]")) pintarEditor();
  cambio();
});

// Enter en un campo de texto no envía nada
editor.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault();
});

let rutaImagen = "";
const archivoImagen = $<HTMLInputElement>("[data-archivo-imagen]");
const archivoJSON = $<HTMLInputElement>("[data-archivo-json]");

document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>("[data-accion]");
  if (!b) return;
  const accion = b.dataset.accion!;
  const ruta = b.dataset.ruta ?? "";
  const i = Number(b.dataset.i);
  const lista = ruta ? (leer(ruta) as any[]) : [];
  if (b.closest("summary")) e.preventDefault(); // que los botones del encabezado no abran/cierren

  switch (accion) {
    case "subir": if (i > 0) { [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]]; } break;
    case "bajar": if (i < lista.length - 1) { [lista[i + 1], lista[i]] = [lista[i], lista[i + 1]]; } break;
    case "duplicar": {
      const copia = clonar(lista[i]);
      if (copia && typeof copia === "object" && "id" in copia) copia.id = copia.id + "-" + Date.now().toString(36);
      if (copia?.nombre) copia.nombre += " (copia)";
      lista.splice(i + 1, 0, copia);
      break;
    }
    case "eliminar": {
      const nombre = editor.querySelector(`[data-item="${ruta}.${i}"] .item__titulo`)?.textContent ?? "este elemento";
      if (!confirm(`¿Eliminar «${nombre}»? No se puede deshacer.`)) return;
      lista.splice(i, 1);
      break;
    }
    case "agregar": {
      const pest = PESTANAS.find((x) => x.id === pestana)!;
      const col = pest.campos.find((c): c is Extract<Campo, { t: "coleccion" }> => c.t === "coleccion" && c.r === ruta)!;
      lista.push(col.nuevo());
      pintarEditor();
      const nuevo = editor.querySelector<HTMLDetailsElement>(`[data-item="${ruta}.${lista.length - 1}"]`);
      if (nuevo) { nuevo.open = true; nuevo.querySelector<HTMLElement>("input, textarea")?.focus(); }
      cambio();
      return;
    }
    case "agregar-imagen": lista.push(""); break;
    case "quitar-imagen": lista.splice(i, 1); break;
    case "vaciar-imagen": escribir(ruta, ""); break;
    case "subir-imagen": rutaImagen = ruta; archivoImagen.click(); return;
    case "colores-originales": estado.tema = clonar(BASE.tema); break;
    case "publicar": publicar(); return;
    case "exportar": exportar(); cerrarMenu(); return;
    case "importar": archivoJSON.click(); cerrarMenu(); return;
    case "restaurar": restaurar(); cerrarMenu(); return;
    case "menu-datos": {
      const m = $("#menu-datos");
      m.hidden = !m.hidden;
      b.setAttribute("aria-expanded", String(!m.hidden));
      return;
    }
    case "alternar-vista": {
      const oculto = panel.classList.toggle("sin-vista");
      b.setAttribute("aria-pressed", String(!oculto));
      return;
    }
    default: return;
  }
  pintarEditor();
  cambio();
});

function cerrarMenu() {
  $("#menu-datos").hidden = true;
  $("[data-accion='menu-datos']").setAttribute("aria-expanded", "false");
}
document.addEventListener("click", (e) => {
  if (!(e.target as Element).closest(".menu-mas")) cerrarMenu();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarMenu(); });

/* ---------- imágenes subidas: se reducen a WebP de máx. 1600 px ---------- */

archivoImagen.addEventListener("change", async () => {
  const f = archivoImagen.files?.[0];
  archivoImagen.value = "";
  if (!f || !rutaImagen) return;
  if (!f.type.startsWith("image/")) return avisar("Ese archivo no es una imagen.", true);
  try {
    const url = f.type === "image/svg+xml" && f.size < 60_000 ? await leerComoDataURL(f) : await comprimir(f, 1600, 0.8);
    escribir(rutaImagen, url);
    pintarEditor();
    cambio();
    if (url.length > 600_000) avisar("Imagen guardada, pero es pesada. El navegador solo guarda ~5 MB en total.", true);
  } catch {
    avisar("No se pudo leer la imagen.", true);
  }
});

function leerComoDataURL(f: Blob): Promise<string> {
  return new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = mal;
    r.readAsDataURL(f);
  });
}

async function comprimir(f: File, max: number, calidad: number): Promise<string> {
  const bmp = await createImageBitmap(f);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(bmp.width * k);
  lienzo.height = Math.round(bmp.height * k);
  lienzo.getContext("2d")!.drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
  return lienzo.toDataURL("image/webp", calidad);
}

/* ---------- publicar, exportar, importar, restaurar ---------- */

function publicar() {
  const r = almacen.publicar(estado);
  if (!r.ok) return avisar(r.error, true);
  almacen.guardarBorrador(estado);
  avisar("Publicado en este navegador. Abre «Ver sitio» para comprobarlo.");
}

function exportar() {
  const blob = new Blob([JSON.stringify(estado, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "contenido.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  avisar("Se descargó contenido.json. Reemplaza con él src/data/contenido.json.");
}

archivoJSON.addEventListener("change", async () => {
  const f = archivoJSON.files?.[0];
  archivoJSON.value = "";
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data?.secciones || !data?.marca) throw new Error("formato");
    estado = completar(BASE, data);
    pintarEditor(false);
    cambio();
    avisar("Contenido importado como borrador. Revísalo y publica.");
  } catch {
    avisar("Ese archivo no es un contenido de COCOW válido.", true);
  }
});

function restaurar() {
  if (!confirm("Esto borra el borrador y lo publicado en ESTE navegador y vuelve al contenido original del sitio. ¿Continuar?")) return;
  almacen.borrarTodo();
  estado = clonar(BASE);
  pintarEditor(false);
  enviarVista();
  avisar("Contenido original restaurado.");
}

/* ---------- vista previa: escritorio / celular ---------- */

document.querySelectorAll<HTMLButtonElement>("[data-ancho]").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll("[data-ancho]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    iframe.style.width = b.dataset.ancho!;
  }),
);

/* ---------- navegación entre pestañas ---------- */

window.addEventListener("hashchange", () => {
  pestana = location.hash.slice(1) || "inicio";
  pintarNav();
  pintarEditor(false);
  editor.scrollTop = 0;
  editor.focus({ preventScroll: true });
});

window.addEventListener("beforeunload", () => { almacen.guardarBorrador(estado); });

pintarNav();
pintarEditor(false);
actualizarEstado();
