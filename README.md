# Invoice Management App

A responsive React invoice manager built with TanStack Start. It supports creating, viewing, editing, deleting, drafting, marking invoices as paid, status filtering, theme switching, and local persistence.

## Setup

```bash
npm install
npm run dev
```

## Architecture

- `src/routes/index.tsx` contains the invoice application route and reusable UI sections.
- `src/styles.css` defines semantic design tokens, light/dark themes, and responsive styling.
- Invoice state is stored in `localStorage` under `invoice-management-app:invoices`.
- Theme preference is stored in `localStorage` under `invoice-management-app:theme`.

## Trade-offs

- Persistence uses localStorage per the final requirement, so data is browser-specific and not shared across devices.
- The implementation keeps the app React-only and avoids backend setup.
- The Figma screenshots were used as visual reference rather than embedded assets.

## Accessibility notes

- Uses semantic buttons, labels, fieldsets, headings, and form controls.
- Delete confirmation uses native `<dialog>`, which supports focus trapping and ESC close behavior.
- Validation messages are shown inline and prevent invalid submissions.
- Interactive elements include visible hover and focus states.

## Future improvements

- Add user accounts and cross-device sync.
- Add export to PDF.
- Add sorting and search.
