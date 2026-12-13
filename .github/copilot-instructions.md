# HelpDesk-Pro Repository Instructions

## Repository shape

- This is a two-package workspace, with separate npm projects under `client/` and `server/`.
- The client is the only implemented application area. It is a React 19 + Vite 8 single-page application.
- The server package currently contains dependencies and a placeholder test script only; it has no tracked source files or runnable entry point yet.
- Do not run or document server commands such as `npm start` unless server implementation and scripts have been added.

## Commands

Run client commands from `client/`.

- Install dependencies: `npm ci`
- Development server: `npm run dev`
- Production build: `npm run build`
- Lint entire client: `npm run lint`
- Lint one file: `npx eslint src/App.jsx`
- Preview a completed build: `npm run preview`

There is no test runner or test script in either package. Do not claim test coverage or use `npm test` for this repository. When tests are introduced, add or update this file with the exact full-suite and single-test commands.

The server package has no usable `npm run` command beyond its placeholder `test` script, which exits with an error. Its package dependencies include Express 5, Mongoose 9, CORS, dotenv, and Nodemon.

## Architecture

- `client/src/main.jsx` creates the React root and wraps `App` in `StrictMode`.
- `client/src/App.jsx` is the current root component and owns the only client state (`count`) for the starter counter.
- `client/src/App.css` and `client/src/index.css` are separate style layers: component/page styling and global theme/reset styling.
- `client/vite.config.js` enables the React plugin. `client/eslint.config.js` applies recommended JavaScript, React Hooks, and Vite React Refresh rules to `**/*.{js,jsx}`.
- Vite serves `client/index.html`, which mounts `/src/main.jsx`; static public assets live under `client/public/`, while imported images live under `client/src/assets/`.
- CSS uses the native CSS nesting syntax supported by the Vite/PostCSS toolchain and shared theme variables in `:root`.

## Conventions

- Client source uses ES modules (`"type": "module"`), JSX, and semicolon-free JavaScript.
- Keep React components in `client/src/` and import assets through `App.jsx` or another component rather than placing app-specific code in `public/`.
- Global theme variables and page resets belong in `client/src/index.css`; component-specific styles belong in `client/src/App.css`.
- Preserve the browser and React Hook globals configured in `eslint.config.js`; lint failures should be resolved in source rather than disabled globally.
- Package boundaries are separate: install and run client dependencies from `client/`, and server dependencies from `server/`. Do not add a single root package script until a root workspace/package setup exists.
