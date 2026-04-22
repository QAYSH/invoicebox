
I’ll build a responsive full-stack Invoice Management App in React, using the provided Figma screenshots as the visual reference and a backend database for persistence.

What I’ll build:
- Replace the current placeholder home page with the invoice dashboard.
- Add invoice list view with:
  - Invoice cards/rows
  - Status badges for Draft, Pending, and Paid
  - Total amount, due date, client name, and invoice ID
  - Empty state when no invoices exist or filters match nothing
- Add invoice detail view with:
  - Full sender/client billing details
  - Itemized invoice table
  - Totals
  - Status badge
  - Actions to edit, delete, or mark as paid
- Add invoice create/edit form with:
  - Sender address
  - Client details
  - Invoice date, payment terms, description
  - Dynamic invoice items
  - Save as draft
  - Save/send as pending
  - Validation errors and visual error states
- Add delete confirmation modal with keyboard-friendly behavior.
- Add status filtering for All, Draft, Pending, and Paid.
- Add light/dark theme toggle with saved preference across reloads.
- Add responsive layouts for mobile, tablet, and desktop.
- Add hover/focus states for buttons, links, invoice rows, filters, inputs, and modal controls.
- Add backend persistence so invoices survive across sessions and devices.
- Add accessible semantics, labels, keyboard navigation, focus states, and good contrast.
- Add route-level metadata and clean route structure for list/detail flows.
- Add README content covering setup, architecture, trade-offs, accessibility notes, and future improvements.

What I’ll need from you:
- Screenshots exported from the Figma design, ideally:
  - Desktop invoice list
  - Desktop invoice detail
  - Desktop invoice form
  - Mobile invoice list
  - Mobile invoice detail/form
  - Light and dark variants if available
  - Modal/filter states if available
- Confirmation that backend database persistence should be available without requiring user login, unless you want invoices scoped per authenticated user.
- If authentication is required, I’ll add a simple sign-in flow and ensure invoice records are user-scoped.

Implementation approach:
- Use the existing TanStack Start React app structure.
- Enable backend database tables for invoices and invoice items.
- Use validated server functions for create, read, update, delete, save draft, and mark paid operations.
- Keep invoice status transitions constrained:
  - Draft can be edited and saved as Draft or Pending.
  - Pending can be edited or marked Paid.
  - Paid cannot be changed back to Draft.
- Build reusable components:
  - Layout/header
  - Theme toggle
  - Invoice list item
  - Status badge
  - Filter control
  - Invoice form
  - Item editor
  - Delete modal
  - Empty state
- Test the app for:
  - CRUD behavior
  - Validation failures
  - Status filtering
  - Theme persistence
  - Mobile responsiveness
  - No horizontal overflow
  - Keyboard/modal behavior
  - No console errors
