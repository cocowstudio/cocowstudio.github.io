# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (static output) + GSAP. The user chose "Astro o Next.js"; Astro was picked because the site is content-led, builds to plain static files that can be hosted for free, and the `/admin` panel fits as one more page. No backend yet: the panel stores content in `localStorage` and exports/imports JSON.

## Users

- **Primary:** owners of small businesses and entrepreneurs in San Juan Bautista Tuxtepec, Oaxaca, and nearby towns (shops, cafés, restaurants, bakeries, boutiques, local services). Most sell through Instagram/Facebook posts and WhatsApp, and they reach the page from a phone, usually from a COCOW post or a direct link.
- **Their job:** decide whether COCOW can help them sell better, understand what it does in plain words, and start a conversation (WhatsApp first).
- **Secondary:** the COCOW founder, who edits the page from `/admin` without touching code.

## Product Purpose

The official landing page of COCOW Creative Studio, a creative studio in its early stage. It presents five services (web design and development, advertising/creative design, commercial analysis and diagnosis, digital-presence optimisation, strategy and communication) and turns interest into a contact. Success = visitors who start a WhatsApp or Instagram conversation about a project.

## Positioning

"Del post al pedido": COCOW does not stop at attractive content. It connects a business's posts to tools that make it easy to ask, quote and order (catalogs, quote builders, landing pages with direct WhatsApp orders), and it reviews how a business presents products and prices to find friction.

## Operating Context

- Visitors browse on phones, often on mobile data; the page must load fast and work one-handed.
- Contact happens on WhatsApp and Instagram; email is secondary.
- The founder works alone, up to 8 h/day, with almost no budget: free hosting, no paid services.

## Capabilities and Constraints

- Landing (short, decided 28-nov-2026: understood in under 10 seconds, more visual than textual): 5 blocks: (1) animated hero where pieces fly in a loop behind the owl, plus an orange ticker of services; (2) a moving reel of work; (3) services as phone screens that rise in a fan and take turns at the front (a stacked deck on mobile), one line each; (4) "Del post al pedido" with the auto-playing phone; (5) CTA and footer. Presentation, method, benefits, features and FAQ still exist but are off by default in `/admin`. Testimonials appear only when real ones exist.
- No numbers or results are shown until real ones exist. The work reel will be filled with the founder's own pieces (`recursos/piezas-propias/LEEME.md`, format "imagen" in `/admin`).
- `/admin`: edit texts, services, projects, FAQ, contact links, colours, logo and images; toggle and reorder; preview; restore defaults. Storage is `localStorage` (per browser) with JSON export/import. **There is no real authentication**: the panel must say so and must not pretend to protect data.
- Undecided: WhatsApp number, Instagram handle, email, privacy notice text, prices.

## Brand Commitments

- Name: **COCOW Creative Studio**. Concept: **DEL POST AL PEDIDO**.
- Personality: creative, intelligent, modern, close, strategic, experimental, professional; never cold-corporate, never improvised.
- Language: Spanish (Mexico), "tú".
- The user made binding (28-nov-2026, replaces the earlier dark direction): a **light, warm, close and fun visual direction with the owl as protagonist**, professional without being cold. The commercial structure stays based on `references/referencia-2-visual.mp4` (the wireframe walkthrough).
- Palette (tokens copied from `marca-cocow/tokens/colores.css` into `src/styles/marca-colores.css`): Crema `#FFF6E9` (base), Blanco `#FFFFFF` (cards), Naranja `#FF7A1A` (main CTAs with carbón text, icons, shapes), Morado `#5B2A86` (1–2 contrast bands, keywords, links, active states), Amarillo `#FFC93C` (point accents only; never text on light backgrounds), Carbón `#1F1B24` (text). Rough proportion 60/18/10/9/3. Components use only the semantic variables in `landing.css`.
- Type: Poppins (the brand's support font), self-hosted under SIL OFL.
- Logo: **a final logo system exists in `marca-cocow/`** (read-only; copies in `public/marca/`). Header: horizontal imagotipo (isotipo alone under 360 px); hero: the owl isotipo; purple bands: negativo version; footer: isologo; favicon: `favicon-app`. Never distort, recolour or add effects. The header logo stays replaceable from `/admin`.

## Evidence on Hand

- No client work, testimonials, metrics, awards or press exist. **None may be invented.** Showcase items are concepts/demos and must be labelled as such.
- Three private demos exist (`demos/`), but they use real businesses' content without permission and **must not** appear on this page.
- Provisional stock photographs: `cocow/recursos/CREDITOS.md` (Unsplash License).

## Product Principles

1. Every element has a commercial job: it helps someone understand, trust or contact.
2. Honest by default: no invented numbers, clients, reviews or guaranteed results.
3. Phone first: the page is judged on a phone over mobile data.
4. The owner can run it: content changes happen in `/admin`, not in code.

## Accessibility & Inclusion

WCAG 2.1 AA: contrast, keyboard navigation, visible focus, labels, alt text, `prefers-reduced-motion` respected (content never hidden behind motion).
