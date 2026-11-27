# Bill Splitter

A small React app for splitting a restaurant bill fairly.

- Add the people at the table.
- Add each item with its price.
- Tick who shared each item. A shared item is split evenly between them.
- Set sales tax and tip. Both are shared in proportion to what each person ordered.
- See exactly what each person owes. Every breakdown adds up to the bill's total to the cent.

Your people and items are saved in your browser (localStorage), so a refresh keeps them.

Built with React 19, TypeScript, Vite, and Vitest. The bill logic in `src/lib/bill.ts` has no UI code and is fully unit-tested.

## Scripts

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm install`       | Install dependencies                           |
| `npm run dev`       | Start the dev server at http://localhost:3000  |
| `npm test`          | Run the unit tests once                        |
| `npm run typecheck` | Type-check without emitting                    |
| `npm run build`     | Type-check and produce `dist/`                 |
| `npm run preview`   | Serve the production build at port 3000        |

## Project layout

```
src/lib/bill.ts          Split logic: allocation, tax, tip, totals (pure)
src/lib/bill.test.ts     Unit tests for the logic
src/lib/usePersistedState.ts  localStorage-backed state hook
src/lib/format.ts        Currency formatting
src/components/          PeopleEditor, ItemsEditor, SettingsPanel, Summary
src/App.tsx              State and layout
src/main.tsx             Entry point
.github/workflows/ci.yml Typecheck, test, build on every push and PR;
                         deploys `main` to GitHub Pages
```

## CI/CD

The workflow in `.github/workflows/ci.yml`:

- **On every push and pull request:** installs dependencies, runs the typecheck, the tests, and the build, then uploads the built site as an artifact.
- **On pushes to `main`:** if the checks pass, deploys the site to GitHub Pages.

To enable Pages for a fork, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.

## License

MIT
