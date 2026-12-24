# Jay Vekariya, portfolio

My portfolio site. It shows three systems I've worked on, and a small demo of the idea behind one of them: what happens when 200 orders arrive in two seconds.

**Live: https://jayvekariya.vercel.app**

![The top of the home page, after the order demo has run. Without a queue, 104 orders were created and 96 timed out. With one, all 200 were created.](docs/home.png)

It is built with Next.js, TypeScript and Tailwind CSS, and runs on Vercel.

## The main decisions, and why

- **Show the idea before explaining it.** The order demo comes before the case studies. You can see what a queue is good for without knowing the word.
- **Keep the rules of the demo apart from the drawing.** One file decides what happens to every order, and it draws nothing. So the unit tests can follow all 200 orders. Each one is always in exactly one state, and the side with the queue always ends with 200 created, even after a crash.
- **Make every page static.** There is no database, no login and no CMS, so there is little that can break. The build fails if a page stops being static.
- **Write the case studies as MDX files.** The words are easy to change, and a diagram can stand between two paragraphs. Every diagram is drawn twice, wide for a laptop and tall for a phone, because one drawing can't be read well on both.
- **Let the visitor send the form.** When a contact form fails silently, nobody finds out. So the form on the [Hire me page](https://jayvekariya.vercel.app/hire) sends nothing itself. It turns the answers into an email, which people read first and send from their own account. The site stores nothing.
- **Need no JavaScript for reading.** Only the demo and that form need it. The whole site also works with a keyboard only. Tests check both on every page.
- **Load the typeface with `next/font`.** In a test build, loading it from a stylesheet made the headings jump and cut the mobile Lighthouse score for performance from 100 to 86.
- **Look like a loading bay.** The site is about systems that must not lose anything on the way, so it uses cardboard, tape and shipping labels.
- **Keep client work confidential.** There are no client names, screenshots or client data. The diagrams are drawn for this site. Sample data is made up, and the page says so.

## How AI was used

I built this site with AI coding tools. I gave them a brief with the facts, the design and the rules, and no part went live until I approved it.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks the types. |
| `npm run lint` | Checks the code with ESLint. |
| `npm run test:unit` | Runs the unit tests. |
| `npm test` | Runs all tests. It builds the site and opens every page in a real browser, as a laptop and as a phone. Run `npx playwright install chromium` once before it. |

GitHub Actions runs all of them on every push. There, the tests also run the demo and the form in Safari's engine, and open the links to GitHub and YouTube.

## Where things are

- `src/app/work/<name>/page.mdx` is a case study. `src/lib/case-studies.ts` lists them in order.
- `src/components/` has the parts of the pages. `diagram.tsx` has the boxes and arrows that all diagrams share.
- `src/lib/hire.ts` has the questions of the form, and turns the answers into an email. `src/components/hire-parcel.tsx` is the parcel around it.
- `tests/` has the browser tests, and `tests/unit/` the unit tests.

The order demo has four parts:

- `src/lib/simulation.ts` decides what happens to every order, and when.
- `src/lib/stage.ts` decides where each parcel stands.
- `src/lib/scene.ts` moves the parcels and draws them on a canvas.
- `src/components/order-demo.tsx` has the buttons, the counters and the line that says what is happening.
