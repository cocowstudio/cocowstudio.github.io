// Interacciones de la landing (sin GSAP): menú móvil, filtros, muro curvo, visor,
// recorrido «Del post al pedido», barra de contacto y navegación activa.
// iniciar() devuelve una función que deshace todo (la vista previa vuelve a renderizar).
import type { Contenido } from "./tipos";
import { digitos, enlaceInstagram } from "./render";

type Limpiar = () => void;
const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function iniciarInteracciones(raiz: HTMLElement, c: Contenido): Limpiar {
  const limpiezas: Limpiar[] = [];
  const on = <K extends keyof HTMLElementEventMap>(el: EventTarget, ev: K | string, fn: (e: any) => void, opt?: AddEventListenerOptions) => {
    el.addEventListener(ev, fn, opt);
    limpiezas.push(() => el.removeEventListener(ev, fn, opt));
  };

  /* ---- menú móvil ---- */
  const btnMenu = raiz.querySelector<HTMLButtonElement>("[data-menu-abrir]");
  const menu = raiz.querySelector<HTMLElement>("[data-menu]");
  if (btnMenu && menu) {
    menu.querySelectorAll("nav li").forEach((li, i) => (li as HTMLElement).style.setProperty("--n", String(i)));
    const cerrar = (devolverFoco = true) => {
      menu.hidden = true;
      menu.classList.remove("abierto");
      btnMenu.setAttribute("aria-expanded", "false");
      btnMenu.querySelector("span")!.textContent = "Menú";
      document.documentElement.style.overflow = "";
      if (devolverFoco) btnMenu.focus();
    };
    const abrir = () => {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add("abierto"));
      btnMenu.setAttribute("aria-expanded", "true");
      btnMenu.querySelector("span")!.textContent = "Cerrar";
      document.documentElement.style.overflow = "hidden";
      menu.querySelector<HTMLAnchorElement>("a")?.focus();
    };
    on(btnMenu, "click", () => (menu.hidden ? abrir() : cerrar()));
    on(menu, "click", (e: MouseEvent) => { if ((e.target as Element).closest("a")) cerrar(false); });
    on(document, "keydown", (e: KeyboardEvent) => { if (e.key === "Escape" && !menu.hidden) cerrar(); });
    on(window, "resize", () => { if (!menu.hidden && innerWidth > 960) cerrar(false); });
    limpiezas.push(() => (document.documentElement.style.overflow = ""));
  }

  /* ---- cabecera con fondo al bajar ---- */
  const cab = raiz.querySelector<HTMLElement>("[data-cabecera]");
  if (cab) {
    const revisar = () => cab.classList.toggle("con-fondo", scrollY > 40);
    revisar();
    on(window, "scroll", revisar, { passive: true });
  }

  /* ---- navegación activa ---- */
  const enlaces = [...raiz.querySelectorAll<HTMLAnchorElement>(".cabecera__nav a[href^='#']")];
  const secciones = enlaces.map((a) => raiz.querySelector<HTMLElement>(a.getAttribute("href")!)).filter(Boolean) as HTMLElement[];
  if (secciones.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entradas) => {
      for (const en of entradas) {
        if (!en.isIntersecting) continue;
        const id = "#" + en.target.id;
        enlaces.forEach((a) => (a.getAttribute("href") === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    secciones.forEach((s) => io.observe(s));
    limpiezas.push(() => io.disconnect());
  }

  /* ---- muro curvo + filtros ---- */
  const pista = raiz.querySelector<HTMLElement>("[data-muro-pista]");
  if (pista) {
    const piezas = [...pista.querySelectorAll<HTMLElement>(".pieza")];
    let marco = 0;
    const curvar = () => {
      marco = 0;
      if (reducido()) return;
      const centro = innerWidth / 2;
      for (const p of piezas) {
        if (p.hidden) continue;
        const r = p.getBoundingClientRect();
        const d = Math.max(-1.4, Math.min(1.4, (r.left + r.width / 2 - centro) / centro));
        p.style.setProperty("--ry", `${(-d * 16).toFixed(2)}deg`);
        p.style.setProperty("--tz", `${(-Math.abs(d) * 70).toFixed(1)}px`);
      }
    };
    const pedir = () => { if (!marco) marco = requestAnimationFrame(curvar); };
    on(pista, "scroll", pedir, { passive: true });
    on(window, "resize", pedir);
    curvar();
    limpiezas.push(() => cancelAnimationFrame(marco));

    raiz.querySelectorAll<HTMLButtonElement>("[data-muro-mover]").forEach((b) =>
      on(b, "click", () => {
        const paso = (piezas[0]?.offsetWidth ?? 300) + 16;
        pista.scrollBy({ left: Number(b.dataset.muroMover) * paso * 2, behavior: reducido() ? "auto" : "smooth" });
      }),
    );

    const vacio = raiz.querySelector<HTMLElement>("[data-muro-vacio]");
    const filtros = [...raiz.querySelectorAll<HTMLButtonElement>("[data-filtro]")];
    filtros.forEach((b) =>
      on(b, "click", () => {
        const cat = b.dataset.filtro ?? "";
        filtros.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        let visibles = 0;
        for (const p of piezas) {
          const ver = !cat || p.dataset.categoria === cat;
          p.hidden = !ver;
          if (ver) visibles++;
        }
        if (vacio) vacio.hidden = visibles > 0;
        pista.scrollTo({ left: 0 });
        pedir();
      }),
    );
  }

  /* ---- visor de proyectos ---- */
  const visor = raiz.querySelector<HTMLDialogElement>("[data-visor]");
  const datos = raiz.querySelector<HTMLScriptElement>("#datos-visor");
  if (visor && datos) {
    type P = { id: string; nombre: string; categoria: string; descripcion: string; tipo: string; imagenes: string[] };
    let lista: P[] = [];
    try { lista = JSON.parse(datos.textContent || "[]"); } catch { /* sin datos */ }
    let actual = 0;
    let origen: HTMLElement | null = null;
    const $ = (s: string) => visor.querySelector<HTMLElement>(s)!;
    const pintar = () => {
      const p = lista[actual];
      if (!p) return;
      $("[data-visor-titulo]").textContent = p.nombre;
      $("[data-visor-cat]").textContent = p.categoria;
      $("[data-visor-desc]").textContent = p.descripcion;
      $("[data-visor-tipo]").innerHTML = p.tipo === "real"
        ? '<span class="etiqueta etiqueta--real">Proyecto real</span>'
        : '<span class="etiqueta">Concepto</span> <span class="oculto">Pieza de demostración, no es un trabajo para un cliente.</span>';
      const media = $("[data-visor-media]");
      media.replaceChildren(...p.imagenes.map((src, i) => {
        const im = new Image();
        im.src = src;
        im.alt = i === 0 ? `${p.nombre}: imagen principal` : `${p.nombre}: imagen ${i + 1}`;
        im.decoding = "async";
        return im;
      }));
      media.scrollTop = 0;
    };
    const visibles = () => lista.map((p) => p.id); // el reel duplica piezas para el bucle; se navega por la lista
    raiz.querySelectorAll<HTMLElement>("[data-proyecto]").forEach((b) =>
      on(b, "click", () => {
        actual = Math.max(0, lista.findIndex((p) => p.id === b.dataset.proyecto));
        origen = b;
        pintar();
        visor.showModal();
      }),
    );
    visor.querySelectorAll<HTMLButtonElement>("[data-visor-mover]").forEach((b) =>
      on(b, "click", () => {
        const ids = visibles();
        const pos = ids.indexOf(lista[actual]?.id);
        const sig = ids[(pos + Number(b.dataset.visorMover) + ids.length) % ids.length];
        actual = Math.max(0, lista.findIndex((p) => p.id === sig));
        pintar();
      }),
    );
    on($("[data-visor-cerrar]"), "click", () => visor.close());
    on(visor, "click", (e: MouseEvent) => { if (e.target === visor) visor.close(); });
    on(visor, "close", () => origen?.focus());
    on(visor, "keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        visor.querySelector<HTMLButtonElement>(`[data-visor-mover="${e.key === "ArrowRight" ? 1 : -1}"]`)?.click();
      }
    });
  }

  /* ---- aviso de privacidad ---- */
  const aviso = raiz.querySelector<HTMLDialogElement>("#aviso");
  raiz.querySelectorAll("[data-abrir-aviso]").forEach((b) => on(b, "click", () => aviso?.showModal()));
  if (aviso) on(aviso, "click", (e: MouseEvent) => { if (e.target === aviso) aviso.close(); });

  /* ---- recorrido: pasos y pantallas ---- */
  /* ---- servicios: ventanas de celular que se turnan al frente ---- */
  const mov = raiz.querySelector<HTMLElement>("[data-moviles]");
  if (mov) {
    const items = [...mov.querySelectorAll<HTMLElement>(".movil")];
    const puntos = [...mov.querySelectorAll<HTMLButtonElement>("[data-movil-ir]")];
    let actual = 0;
    let reloj = 0;
    let visible = false;
    let quieto = false; // el usuario eligió una: deja de avanzar sola
    const mostrar = (i: number) => {
      actual = (i + items.length) % items.length;
      items.forEach((el, j) => el.classList.toggle("es-activo", j === actual));
      puntos.forEach((b, j) => b.setAttribute("aria-pressed", String(j === actual)));
    };
    const parar = () => { clearInterval(reloj); reloj = 0; };
    const arrancar = () => {
      parar();
      if (visible && !quieto && !reducido() && !mov.dataset.scroll) reloj = window.setInterval(() => mostrar(actual + 1), 2800);
    };
    // en el celular el scroll manda: estas elecciones se piden al mazo (motion.ts) y él mueve el scroll
    const elegir = (i: number) => {
      if (mov.dataset.scroll) mov.dispatchEvent(new CustomEvent("movil:elegir", { detail: i }));
      else { quieto = true; parar(); mostrar(i); }
    };
    on(mov, "movil:ir", (e: CustomEvent<number>) => mostrar(e.detail));
    items.forEach((el, i) => {
      // tocar una ventana de atrás la trae al frente; la del frente abre WhatsApp
      on(el.querySelector(".movil__marco")!, "click", (e: MouseEvent) => {
        if (i !== actual) { e.preventDefault(); elegir(i); }
      });
      on(el, "focusin", () => { if (!mov.dataset.scroll) { quieto = true; parar(); mostrar(i); } });
      on(el, "pointerenter", (e: PointerEvent) => { if (e.pointerType === "mouse") { parar(); mostrar(i); } });
    });
    on(mov, "pointerleave", (e: PointerEvent) => { if (e.pointerType === "mouse") arrancar(); });
    puntos.forEach((b, i) => on(b, "click", () => elegir(i)));
    // saltar: anterior / siguiente (en el mazo con scroll no da la vuelta; en el abanico sí)
    mov.querySelectorAll<HTMLButtonElement>("[data-movil-paso]").forEach((b) => on(b, "click", () => {
      const destino = actual + Number(b.dataset.movilPaso);
      elegir(mov.dataset.scroll ? Math.max(0, Math.min(items.length - 1, destino)) : (destino + items.length) % items.length);
    }));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) arrancar(); else parar(); }, { threshold: 0.4 });
      io.observe(mov);
      limpiezas.push(() => { io.disconnect(); parar(); });
    }
  }

  const rec = raiz.querySelector<HTMLElement>("[data-recorrido]");
  if (rec) {
    const pasos = [...rec.querySelectorAll<HTMLButtonElement>("[data-paso]")];
    const pantallas = [...rec.querySelectorAll<HTMLElement>("[data-pantalla]")];
    const mostrar = (i: number) => {
      pasos.forEach((p, j) => p.setAttribute("aria-pressed", String(j === i)));
      pantallas.forEach((p, j) => {
        p.classList.toggle("activa", j === i);
        p.setAttribute("aria-hidden", String(j !== i));
      });
      rec.dataset.pasoActual = String(i);
    };
    mostrar(0);
    (rec as any).__mostrarPaso = mostrar; // motion.ts lo usa al hacer scroll en escritorio
    pasos.forEach((p, i) =>
      on(p, "click", () => {
        mostrar(i);
        rec.dispatchEvent(new CustomEvent("paso-elegido", { detail: i }));
      }),
    );

    // Avanza solo mientras se ve (como un video corto), salvo movimiento reducido.
    let reloj = 0;
    const avanzar = () => mostrar((Number(rec.dataset.pasoActual || 0) + 1) % pantallas.length);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(([en]) => {
        clearInterval(reloj);
        delete rec.dataset.auto;
        if (en.isIntersecting && !reducido()) { rec.dataset.auto = ""; reloj = window.setInterval(avanzar, 3200); }
      }, { threshold: 0.35 });
      io.observe(rec.querySelector(".telefono") ?? rec);
      limpiezas.push(() => { io.disconnect(); clearInterval(reloj); });
      pasos.forEach((p) => on(p, "click", () => { clearInterval(reloj); delete rec.dataset.auto; }));
    }
  }

  /* ---- barra de contacto (CTA final) ---- */
  const barra = raiz.querySelector<HTMLFormElement>("[data-barra]");
  if (barra) {
    on(barra, "submit", (e: SubmitEvent) => {
      e.preventDefault();
      const idea = (barra.querySelector("input") as HTMLInputElement).value.trim();
      const nota = raiz.querySelector<HTMLElement>("[data-barra-nota]");
      const base = c.contacto.mensajeWhatsapp || "Hola COCOW, quiero platicar sobre un proyecto.";
      const texto = idea ? `${base}\n\nLo que necesito: ${idea}` : base;
      const n = digitos(c.contacto.whatsapp);
      if (n) {
        window.open(`https://wa.me/${n}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
        return;
      }
      if (c.contacto.correo) {
        location.href = `mailto:${c.contacto.correo}?subject=${encodeURIComponent("Proyecto para mi negocio")}&body=${encodeURIComponent(texto)}`;
        return;
      }
      const ig = enlaceInstagram(c);
      if (ig) { window.open(ig, "_blank", "noopener"); return; }
      if (nota) nota.textContent = "Todavía no hay un canal de contacto configurado. Vuelve pronto.";
    });
  }

  /* ---- año del pie ---- */
  raiz.querySelectorAll("[data-anio]").forEach((s) => (s.textContent = String(new Date().getFullYear())));

  return () => limpiezas.splice(0).forEach((f) => f());
}
