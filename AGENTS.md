<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Site UI & Design Changes Workflow
- Always generate/show visual mockup previews and obtain the user's explicit approval **before** editing any files on the website (`index.html`, `src/`, `public/`, styles, or layout).
- Do not modify site code for visual/UI/layout changes until the user confirms the visual preview.

## GitHub Repository Import / Export Hygiene
- Whenever importing, exporting, or pushing a project to a new GitHub repository, always remove generic deployment guide sections (such as `Free One-Click Deployment`, `Deploy on Vercel`, and `Deploy on Netlify`) from `README.md` so they are never published to the repo.
