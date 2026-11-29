// Forma del contenido editable. Lo que cambia en /admin cambia aquí.
export interface Paso { titulo: string; texto: string }
export interface Servicio {
  id: string; activo: boolean; nombre: string; descripcion: string; beneficio: string;
  incluye: string[]; imagen: string; boton: string;
}
export interface Proyecto {
  id: string; publicado: boolean; tipo: "concepto" | "real"; nombre: string; categoria: string;
  formato: "flyer" | "landing" | "catalogo" | "editorial" | "tienda" | "imagen"; titularDiseno: string;
  descripcion: string; portada: string; galeria: string[];
}
export interface Testimonio { nombre: string; negocio: string; texto: string; foto: string; permiso: boolean }
export interface Pregunta { pregunta: string; respuesta: string }
export interface Beneficio { titulo: string; texto: string; icono: string }

export interface Contenido {
  version: number;
  marca: { nombre: string; nombreCompleto: string; logoImagen: string; descripcion: string; ubicacion: string };
  tema: { acento: string; acento2: string; fondo: string; texto: string };
  contacto: { whatsapp: string; mensajeWhatsapp: string; instagram: string; correo: string; textoBotonHeader: string };
  nav: { texto: string; destino: string }[];
  secciones: {
    hero: { activa: boolean; titulo: string; subtitulo: string; dato: string; ctaPrincipal: string; ctaSecundario: string;
      etiquetasSuperiores: string[]; pildoras: string[]; fondo: string; tarjetas: string[] };
    presentacion: { activa: boolean; titulo: string; texto: string; textoSecundario: string; imagenes: string[] };
    servicios: { activa: boolean; titulo: string; texto: string };
    trabajo: { activa: boolean; titulo: string; texto: string; filtros: string[] };
    recorrido: { activa: boolean; titulo: string; texto: string; cta: string; negocioEjemplo: string; pasos: Paso[] };
    guia: { activa: boolean; etiqueta: string; titulo: string; texto: string; temas: string[]; boton: string; mensaje: string; antes: string; despues: string };
    metodo: { activa: boolean; titulo: string; texto: string; pasos: Paso[] };
    beneficios: { activa: boolean; titulo: string; items: Beneficio[] };
    caracteristicas: { activa: boolean; titulo: string; imagen: string; items: string[] };
    testimonios: { activa: boolean; titulo: string };
    preguntas: { activa: boolean; titulo: string; texto: string };
    cta: { activa: boolean; titulo: string; texto: string; boton: string; placeholder: string; fondo: string };
  };
  servicios: Servicio[];
  proyectos: Proyecto[];
  testimonios: Testimonio[];
  preguntas: Pregunta[];
  legal: { avisoPrivacidad: string; derechos: string };
  creditos: string;
}
