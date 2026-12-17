# DECODEZINE — Contemporary India, Timeless Soul

A component-driven residential interior architecture & decoration studio website template built with **Next.js 14 (App Router static export)**, **Tailwind CSS**, **GSAP + ScrollTrigger**, and **Three.js / React Three Fiber**.

## Stack

- **Framework:** Next.js 14 (`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`)
- **Styling & Tokens:** Tailwind CSS 3 + centralized CSS RGB tokens in `src/styles/tokens.css`
- **Motion:** GSAP 3 + ScrollTrigger + `@gsap/react` (`src/lib/gsap.ts`)
- **3D Courtyard:** `three` 0.169 + `@react-three/fiber` 8 (`src/components/courtyard/`)
- **Typography:** Self-hosted `@fontsource/cormorant-garamond` & `@fontsource/manrope`

## Customizing for a New Client

### 1. Brand, Copy, Contact & Assets (`src/data/` & `src/utils/data-content.ts`)

All website copy, navigation, projects, services, materials, and courtyard stages live in JSON files inside `src/data/` and are typed & exported through a single utility module: **`src/utils/data-content.ts`**.

- `src/data/site.json`: Studio name, monogram, tagline, sample/placeholder notices, contact info, socials, hero copy, founder bio & portrait (`founderAsset`), and consultation text.
- `src/data/projects.json`: 8 projects powering the Orbit Gallery, `/work/`, and `/projects/[slug]/`. Set `placeholder: false` once real photography and copy are added.
- `src/data/services.json`: The 6 service bento tiles.
- `src/data/materials.json`: The 6 interactive material swatches and macro photographs.
- `src/data/courtyard.json`: The 6 architectural assembly stages and final courtyard photograph.

### 2. Photos (`public/images/` & `ImageAsset`)

Place studio photographs in `public/images/` and set `src: "/images/your-photo.jpg"` on the corresponding `ImageAsset` object in `src/data/*.json`.
- When `src` is omitted (such as the founder portrait frame until shared), `<Photo>` automatically renders an art-directed `--toneN` placeholder with a 7% jaali lattice and shot brief.
- Set `sample: false` when replacing sample imagery with verified studio photography.

### 3. Colors & Themes (`src/styles/tokens.css` & `src/utils/theme-tokens.ts`)

All colors (Day and Evening themes) are stored as RGB triples in **`src/styles/tokens.css`** and mapped directly into **`tailwind.config.ts`**. Editing a single CSS variable updates the entire site's backgrounds, surfaces, typography, borders, and theme transitions.

### 4. Consultation Form Endpoint

Set `contact.formEndpoint` in `src/data/site.json` (for example, a Formspree endpoint URL). While empty, the form validates inputs and displays an honest message directing visitors to email or phone instead of faking submission.

## Scripts

```bash
npm run dev       # Local development server
npm run typecheck # TypeScript verification
npm run build     # Production static export into out/
```
