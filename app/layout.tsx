// Re-export the actual root layout from `src/app/layout` so Next.js
// finds a layout with <html> and <body> tags when it resolves the
// root `app/` directory. This avoids the "missing root layout tags"
// runtime error when pages are placed under `src/app` but Next picks
// the root `app/` folder.

export { default } from '../src/app/layout'
