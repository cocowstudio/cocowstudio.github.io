// Movimiento con GSAP + ScrollTrigger. La idea: que la página se sienta como un video corto.
// · Hero: las piezas vuelan en bucle (entran pequeñas, crecen y salen) y el búho flota.
// · Titulares: entran palabra por palabra.
// · Trabajo: el reel se mueve solo (CSS); aquí se inclina y se desplaza con la velocidad del scroll.
// · Servicios: ventanas de celular que suben en abanico, flotan y se turnan al frente.
// Con «reducir movimiento» no se anima nada: todo el contenido ya está visible en el HTML.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "expo.out"; // equivalente a cubic-bezier(.23,1,.32,1)

/** Envuelve cada palabra en <span class="palabra"><span class="palabra__in">…</span></span> para revelarla. */
function partirPalabras(el: HTMLElement): HTMLElement[] {
  if (!el.dataset.partido) {
    el.dataset.partido = "1";
    const nodos: Text[] = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) nodos.push(w.currentNode as Text);
    for (const n of nodos) {
      const frag = document.createDocumentFragment();
      for (const parte of (n.textContent ?? "").split(/(\s+)/)) {
        if (!parte) continue;
        if (/^\s+$/.test(parte)) { frag.append(parte); continue; }
        const fuera = document.createElement("span");
        fuera.className = "palabra";
        const dentro = document.createElement("span");
        dentro.className = "palabra__in";
        dentro.textContent = parte;
        fuera.append(dentro);
        frag.append(fuera);
      }
      n.replaceWith(frag);
    }
  }
  return [...el.querySelectorAll<HTMLElement>(".palabra__in")];
}

export function iniciarMovimiento(raiz: HTMLElement, { entrada = true } = {}): () => void {
  const mm = gsap.matchMedia();

  mm.add(
    {
      movimiento: "(prefers-reduced-motion: no-preference)",
      escritorio: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      celular: "(max-width: 600px) and (hover: none) and (prefers-reduced-motion: no-preference)", // solo pantallas táctiles
    },
    (m) => {
      const { movimiento, escritorio, celular } = m.conditions as { movimiento: boolean; escritorio: boolean; celular: boolean };
      if (!movimiento) return;
      const q = gsap.utils.selector(raiz);
      const hero = q(".hero")[0] as HTMLElement | undefined;

      /* ---- entrada del hero (una sola vez) ---- */
      if (entrada && hero) {
        const titulo = q("[data-hero='titulo']")[0] as HTMLElement | undefined;
        const tl = gsap.timeline({ defaults: { ease: EASE, duration: 1.1 } });
        tl.from(q(".hero__fondo-buho"), { scale: 0.6, opacity: 0, duration: 1.3 }, 0)
          .from(q("[data-hero='buho']"), { y: 80, opacity: 0, scale: 0.85, duration: 1.2 }, 0.2)
          .from(q("[data-hero='dato']"), { opacity: 0, y: -10, duration: 0.6 }, 0.1);
        if (titulo) tl.from(partirPalabras(titulo), { yPercent: 110, duration: 1, stagger: 0.06 }, 0.15);
        tl.from(q("[data-hero='sub'], [data-hero='ctas']"), { y: 20, opacity: 0, stagger: 0.1, duration: 0.8 }, 0.55)
          .from(q("[data-hero='stickers'] li"), { opacity: 0, scale: 0.6, stagger: 0.12, duration: 0.7, ease: "back.out(2)" }, 0.9)
          .from(q(".cinta"), { yPercent: 100, opacity: 0, duration: 0.9 }, 0.7);
      }

      /* ---- el búho flota (solo se desplaza; el logo no se deforma ni cambia) ---- */
      const buho = q(".hero__buho")[0];
      if (buho) gsap.to(buho, { y: -12, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.4 });

      /* ---- el búho mira de un lado a otro (solo se desplazan las pupilas dentro del ojo) ---- */
      const pupilas = q(".buho__pupila");
      if (pupilas.length) {
        gsap.timeline({ repeat: -1, delay: 1.8, defaults: { duration: 0.45, ease: "power2.inOut" } })
          .to(pupilas, { x: -24, y: 2 })
          .to(pupilas, { x: -24, y: 2, duration: 1.1 })
          .to(pupilas, { x: 12, y: -1, duration: 0.6 })
          .to(pupilas, { x: 12, y: -1, duration: 1.1 })
          .to(pupilas, { x: 0, y: 0 })
          .to(pupilas, { x: 0, duration: 1.6 });
      }

      /* ---- vuelo de piezas: cada tarjeta entra pequeña, crece al centro y sale volando ---- */
      const tarjetas = q(".hero__tarjeta") as HTMLElement[];
      const bucles: gsap.core.Timeline[] = [];
      const limpiar: (() => void)[] = [];
      if (tarjetas.length) {
        const D = 1.5; // cada cuánto entra una nueva
        const vida = 3.6; // lo que dura cada una en pantalla
        const total = Math.max(vida + 0.2, D * tarjetas.length);
        let z = 1;
        gsap.set(tarjetas, { transform: "none", autoAlpha: 0 });
        tarjetas.forEach((el, i) => {
          const tl = gsap.timeline({ repeat: -1, delay: 0.6 + i * D });
          tl.call(() => { el.style.zIndex = String(++z); }, [], 0)
            .fromTo(el,
              { xPercent: 110, yPercent: 85, scale: 0.3, rotation: 14, autoAlpha: 0 },
              { xPercent: 10, yPercent: 0, scale: 1, rotation: -3, autoAlpha: 1, duration: 1.3, ease: "power3.out" }, 0)
            .to(el, { xPercent: -25, yPercent: -10, scale: 1.06, rotation: -7, duration: 1.4, ease: "sine.inOut" }, 1.3)
            .to(el, { xPercent: -120, yPercent: -75, scale: 1.35, rotation: -16, autoAlpha: 0, duration: 0.9, ease: "power2.in" }, 2.7)
            .to({}, { duration: total - vida }, vida);
          bucles.push(tl);
        });
        if (hero) {
          ScrollTrigger.create({
            trigger: hero, start: "top top", end: "bottom top",
            onLeave: () => bucles.forEach((t) => t.pause()),
            onEnterBack: () => bucles.forEach((t) => t.resume()),
          });
        }
      }

      /* ---- formas orgánicas: flotan con el scroll ---- */
      q(".hero__forma, .cta .forma").forEach((el: Element, i: number) => {
        gsap.fromTo(el, { yPercent: i % 2 ? 14 : -14, rotation: 0 }, {
          yPercent: i % 2 ? -14 : 14, rotation: i % 2 ? -12 : 12, ease: "none",
          scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      /* ---- titulares: palabra por palabra, una vez ---- */
      q("[data-revela]").forEach((el: HTMLElement) => {
        gsap.from(partirPalabras(el), {
          yPercent: 110, duration: 0.9, ease: EASE, stagger: 0.05,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      /* ---- reel de trabajo: se inclina con la velocidad y se desplaza con el scroll ---- */
      const filas = q(".reel__fila") as HTMLElement[];
      if (filas.length) {
        const inclinar = gsap.quickTo(filas, "skewX", { duration: 0.6, ease: "power3.out" });
        let calma = 0;
        ScrollTrigger.create({
          trigger: q(".reel")[0], start: "top bottom", end: "bottom top",
          onUpdate: (self) => {
            inclinar(gsap.utils.clamp(-7, 7, self.getVelocity() / -250));
            clearTimeout(calma);
            calma = window.setTimeout(() => inclinar(0), 140);
          },
        });
        filas.forEach((f, i) => {
          gsap.fromTo(f, { x: i % 2 ? -120 : 120 }, {
            x: i % 2 ? 120 : -120, ease: "none",
            scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true },
          });
        });
      }

      /* ---- servicios: ventanas de celular ---- */
      const moviles = q(".movil") as HTMLElement[];
      const zonaMoviles = q(".moviles")[0] as HTMLElement | undefined;
      if (moviles.length && zonaMoviles && celular) {
        // En el celular el mazo avanza con el scroll: la sección se queda fija, la ventana del frente
        // sale volando hacia arriba y la siguiente pasa al frente, siguiendo el dedo.
        const n = moviles.length;
        zonaMoviles.classList.add("moviles--scroll");
        zonaMoviles.dataset.scroll = "1";
        let ultimo = -1;
        const colocar = (p: number) => {
          moviles.forEach((el, i) => {
            const d = i - p;
            if (d < 0) {
              gsap.set(el, { yPercent: d * 115, xPercent: d * -8, rotation: d * 12, scale: 1, autoAlpha: Math.max(0, 1 + d * 1.4), zIndex: 50 + i });
            } else {
              gsap.set(el, { yPercent: d * 3.5, xPercent: d * 4, rotation: d * 4, scale: 1 - Math.min(d, 3) * 0.06, autoAlpha: d > 3 ? 0 : 1, zIndex: 40 - i });
            }
          });
          const activo = Math.min(n - 1, Math.round(p));
          if (activo !== ultimo) { ultimo = activo; zonaMoviles.dispatchEvent(new CustomEvent("movil:ir", { detail: activo })); }
        };
        colocar(0);
        const st = ScrollTrigger.create({
          trigger: q(".servicios")[0], start: "top top", end: () => `+=${(n - 1) * window.innerHeight * 0.55}`,
          pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: (self) => colocar(self.progress * (n - 1)),
        });
        // puntos y ventanas de atrás: llevan el scroll hasta esa ventana
        const ir = (e: Event) => {
          const i = (e as CustomEvent<number>).detail;
          window.scrollTo({ top: st.start + (st.end - st.start) * (i / (n - 1)), behavior: "smooth" });
        };
        zonaMoviles.addEventListener("movil:elegir", ir);
        limpiar.push(() => {
          zonaMoviles.removeEventListener("movil:elegir", ir);
          zonaMoviles.classList.remove("moviles--scroll");
          delete zonaMoviles.dataset.scroll;
          gsap.set(moviles, { clearProps: "all" });
        });
        gsap.from(q(".moviles__control"), { autoAlpha: 0, y: 12, duration: 0.6, scrollTrigger: { trigger: zonaMoviles, start: "top 85%", once: true } });
      } else if (moviles.length && zonaMoviles) {
        // En pantallas grandes: suben girando y quedan en abanico (luego se turnan solas).
        const tl = gsap.timeline({ scrollTrigger: { trigger: zonaMoviles, start: "top 78%", once: true } });
        tl.from(moviles, {
          y: 320, autoAlpha: 0, scale: 0.6, duration: 1.2, ease: "back.out(1.3)",
          rotation: (i: number) => (i - (moviles.length - 1) / 2) * -14,
          stagger: { each: 0.12, from: "center" }, clearProps: "transform",
        }).from(q(".moviles__control"), { autoAlpha: 0, y: 12, duration: 0.6 }, "-=0.5");
      }
      q(".movil__marco").forEach((m: Element, i: number) => {
        gsap.to(m, { y: -10, duration: 2.4 + (i % 3) * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.6 + i * 0.2 });
      });

      /* ---- recorrido: el teléfono entra y se inclina un poco con el scroll ---- */
      const tel = q(".telefono")[0];
      if (tel) {
        gsap.from(tel, {
          y: 120, rotation: -8, opacity: 0, duration: 1.3, ease: EASE,
          scrollTrigger: { trigger: tel, start: "top 92%", once: true },
        });
        if (escritorio) {
          gsap.fromTo(q(".telefono-marco")[0], { rotation: 4 }, {
            rotation: -4, ease: "none",
            scrollTrigger: { trigger: tel, start: "top bottom", end: "bottom top", scrub: true },
          });
        }
      }

      /* ---- mazo 3D (si la sección de presentación está activa en /admin) ---- */
      const cartas = q(".mazo__carta") as HTMLElement[];
      if (cartas.length) {
        const mitad = (cartas.length - 1) / 2;
        gsap.set(cartas, { transform: "none" });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: q(".mazo")[0], start: "top 85%", end: "bottom 35%", scrub: 0.6 },
        });
        cartas.forEach((c, i) => {
          const k = i - mitad;
          tl.fromTo(c,
            { xPercent: 55, yPercent: 6, rotationY: -55, rotationZ: 0, z: -i * 30, opacity: i === cartas.length - 1 ? 1 : 0.6 },
            { xPercent: k * 17, yPercent: k * 3, rotationY: -20, rotationZ: k * 4, z: 0, opacity: 1, ease: "power2.out", duration: 1 },
            0,
          );
        });
      }

      return () => { bucles.forEach((t) => t.kill()); limpiar.forEach((f) => f()); };
    },
  );

  // recalcular cuando cargan las fuentes e imágenes (cambian alturas)
  const refrescar = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refrescar);
  window.addEventListener("load", refrescar, { once: true });

  return () => {
    window.removeEventListener("load", refrescar);
    mm.revert();
  };
}
