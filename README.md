# Tip Splitter

A small web app that works out the tip and splits a bill between people.
Enter the bill, pick a tip, set the number of people, and see what each person pays.
Leftover cents are spread so the shares always add up to the exact total.

Built with TypeScript, Vite, and Vitest. No runtime dependencies.

## Scripts

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm install`       | Install dependencies                  |
| `npm run dev`       | Start the dev server                  |
| `npm test`          | Run the unit tests once               |
| `npm run typecheck` | Type-check without emitting           |
| `npm run build`     | Type-check and produce `dist/`        |
| `npm run preview`   | Serve the production build locally    |

## Project layout

```
src/calc.ts        Pure split logic (integer cents, no DOM)
src/calc.test.ts   Unit tests for the logic
src/main.ts        DOM wiring and rendering
src/style.css      Styles with light and dark themes
index.html         Page markup
.github/workflows/ci.yml   Typecheck, test, build on every push and PR;
                           deploys `main` to GitHub Pages
```

## CI/CD

The workflow in `.github/workflows/ci.yml`:

- **On every push and pull request:** installs dependencies, runs the typecheck, the tests, and the build, then uploads the built site as an artifact.
- **On pushes to `main`:** if the checks pass, deploys the site to GitHub Pages.

To enable Pages for a fork, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.

## License

MIT
