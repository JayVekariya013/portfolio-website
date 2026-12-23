# Jay Vekariya, portfolio

My portfolio site, built with Next.js, TypeScript and Tailwind CSS. Every page is static.

Live: https://jayvekariya.vercel.app

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run typecheck`, `npm run lint` and `npm test` check the code. The tests build the site and open every page in a real browser, so run `npx playwright install chromium` once before them. The unit tests alone are `npm run test:unit`.

## The case studies

Each case study is an MDX file, `src/app/work/<name>/page.mdx`. The diagrams are React components that draw SVG, once for a laptop and once for a phone. `src/components/diagram.tsx` has the boxes and arrows they share.

## The order demo

The home page sends 200 made-up orders to two systems, one without a queue and one with it. Each part has its own file:

- `src/lib/simulation.ts` decides what happens to every order, and when. It has no drawing code, so the unit tests can check every step.
- `src/lib/stage.ts` decides where each parcel stands.
- `src/lib/scene.ts` moves the parcels and draws them on a canvas.
- `src/components/order-demo.tsx` has the buttons, the counters and the line that says what is happening.
