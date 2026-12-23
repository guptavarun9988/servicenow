# Contributing to API X-Ray

- Read the installed ServiceNow ui-discovery and aiux-build guidance before changing UI. Check the accessibility and internationalization packs for templates.
- Keep one implementation in src/lux. Use AIUXElement for pages, AIUXAppLayoutElement for the shell and AIUXWidgetElement for widgets. Import from @servicenow/aiux/aiux-components-core. Use Lit templates, Tailwind and project-prefixed custom elements. No AngularJS, Jelly, inline HTML injection or UI macros.
- Keep loaders deterministic, guard browser-only work and cancel stale completions on selection changes. Preserve keyboard tab navigation, clear focus, reduced motion, 320px reflow and text status labels.
- Keep samples synthetic. Never save tokens, customer data or live log bodies. Leave outbound adapters disabled. Never generate a real replay. Scope changes must update both route registrations and all generated metadata keys.
- Run pnpm run check before deployment. Do not edit src/client/xray.js, dist, dist-metadata or generated keys by hand. Review the generated diff. Commit the lockfile and stable SDK keys.
- Verify the host and named alias. Deploy only with permission to a disposable PDI. No reinstall, global property edits or publication without explicit approval. Verify the PDI entry and native Lux route separately.
