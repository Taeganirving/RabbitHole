# RabbitHole Explorer

Explorer uses React, TypeScript, and Vite to display browsing sessions as interactive graphs with React Flow.

Run these commands from `frontend/`.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies. |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Check TypeScript and build Explorer into `../extension/explorer/`. |
| `npm run lint` | Run ESLint. |
| `npm run preview` | Preview the latest build locally. |

Explorer reads session data from the extension’s local browser storage. To test the full session workflow, build Explorer and [load RabbitHole as a temporary Firefox add-on](../README.md#4-load-the-firefox-extension). See the [privacy policy](../PRIVACY.md) for details on stored data.

Commit the generated `extension/explorer/` files with Explorer changes. CI rebuilds the app and checks for drift, including new and deleted files. Run `node --test tests/*.test.mjs` from the repository root with Node.js 24 for the repository and behavior tests.
