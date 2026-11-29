// Capa de almacenamiento del contenido.
// HOY: localStorage de ESTE navegador (borrador + publicado). No se comparte con otros visitantes.
// MAÑANA: reemplazar estas funciones por llamadas a una API con autenticación
// (por ejemplo Supabase: una tabla `contenido` con una fila JSON y reglas RLS).
// El resto del sitio solo usa estas funciones, así que no hay que tocar nada más.
import type { Contenido } from "./tipos";

const CLAVE_BORRADOR = "cocow:borrador";
const CLAVE_PUBLICADO = "cocow:publicado";

function leer(clave: string): Contenido | null {
  try {
    const raw = localStorage.getItem(clave);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === "object" && data.secciones ? (data as Contenido) : null;
  } catch {
    return null;
  }
}

function escribir(clave: string, c: Contenido): { ok: true } | { ok: false; error: string } {
  try {
    localStorage.setItem(clave, JSON.stringify(c));
    return { ok: true };
  } catch (e) {
    const lleno = e instanceof DOMException && (e.name === "QuotaExceededError" || e.code === 22);
    return {
      ok: false,
      error: lleno
        ? "El navegador no tiene más espacio (límite de unos 5 MB). Usa imágenes más ligeras o rutas a /img/ en lugar de subirlas."
        : "No se pudo guardar en este navegador.",
    };
  }
}

export const almacen = {
  leerBorrador: () => leer(CLAVE_BORRADOR),
  guardarBorrador: (c: Contenido) => escribir(CLAVE_BORRADOR, c),
  leerPublicado: () => leer(CLAVE_PUBLICADO),
  publicar: (c: Contenido) => escribir(CLAVE_PUBLICADO, c),
  borrarTodo() {
    localStorage.removeItem(CLAVE_BORRADOR);
    localStorage.removeItem(CLAVE_PUBLICADO);
  },
  /** Tamaño aproximado ocupado, en bytes. */
  uso(): number {
    let t = 0;
    for (const k of [CLAVE_BORRADOR, CLAVE_PUBLICADO]) t += (localStorage.getItem(k)?.length ?? 0) * 2;
    return t;
  },
  CLAVE_PUBLICADO,
};

/**
 * Completa un contenido guardado con los campos que falten respecto al contenido base
 * (por si en una versión nueva del sitio se agregan campos).
 */
export function completar<T>(base: T, guardado: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(guardado) ? guardado : base) as T;
  if (base && typeof base === "object") {
    const g = (guardado && typeof guardado === "object" ? guardado : {}) as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(base as Record<string, unknown>)) out[k] = k in g ? completar(v, g[k]) : v;
    return out as T;
  }
  return (guardado === undefined || guardado === null || typeof guardado !== typeof base ? base : guardado) as T;
}
