# Lawryan Andrew Darisang: portfolio

Personal portfolio built with Vite, React, TypeScript and Tailwind CSS v4.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Update the content

- **All text, projects, publications, experience and skills:** `src/data/profile.ts`
- **Images & certificates:** `src/assets/` and `src/assets/certificates/` (WebP, imported from `profile.ts`). Add `phone: true` to a project whose screenshot is a phone screen.
- **CV download:** replace `public/Lawryan-Andrew-Darisang-CV.pdf` (compiled from the Overleaf `cv.tex`)
- **Colors and fonts:** the `@theme` block in `src/index.css`

## What's interactive

| Where | What |
| --- | --- |
| Hero | Name drawn as particles that heat up and scatter around the cursor; click for a shockwave (canvas) |
| Projects | Hover shows an "Open" cursor; each project opens a case-study sheet |
| Toolbox | Pick a skill to see which projects and papers used it; projects open from there |
| Everywhere | Smooth scroll (Lenis), custom cursor, magnetic buttons, Ctrl/⌘ K quick menu (Motion) |

Everything respects `prefers-reduced-motion`.

The toolbox counts come from each project's and paper's `stack` in `profile.ts`, so keep tool names
identical in `stack` and `skills` (for example `Tailwind CSS`, not `Tailwind`).

## Deploy

The `dist/` folder is a static site: it works on Vercel, Netlify or GitHub Pages as-is.
