# Tiny Quote Calculator

**A small quoting page for salespeople.** Pick products and quantities, see a running total, get 10% off any line of 100 units or more, and save quotes to look at later.

[![CI](https://github.com/gncrlatienza-eng/tiny-quote-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/gncrlatienza-eng/tiny-quote-calculator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Live demo: tiny-quote-calculator.vercel.app](https://tiny-quote-calculator.vercel.app/)**

![Tiny Quote Calculator with a three-line quote and an expanded saved quote](docs/screenshot.png)

## Features

- **Build a quote:** pick a product (six sample RAM sticks, DDR4 and DDR5) and a quantity. Adding the same product again merges it into its line.
- **Bulk discount:** 100 or more units of one product gets 10% off that line.
- **Running total:** subtotal, discount and total update as you type. Quantities can be edited or removed per line.
- **Notes:** optional free text on each quote, e.g. who picks the order up and when, or a PO number.
- **Saved quotes:** save a quote, see saved quotes newest first, click one to see its lines and notes, and delete it after a confirmation.
- **Input checks:** quantities must be whole numbers from 1 to 100,000. An empty quote can't be saved.

## Run it locally

Needs Node.js 22 or newer (CI uses 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command                           | What it does                                                       |
| --------------------------------- | ------------------------------------------------------------------ |
| `npm test`                        | Runs the tests (Vitest) in watch mode. Add `-- --run` to run once. |
| `npm run lint`                    | Lints with oxlint                                                  |
| `npm run format` / `format:check` | Formats with Prettier / checks formatting                          |
| `npm run build`                   | Type-checks and builds to `dist/`                                  |

CI (GitHub Actions) runs install, lint, format check, tests and build on every push to `main` and every pull request. Vercel deploys `main` automatically.

## How it's built

React + TypeScript (Vite). The pricing rules don't know about React, and only one file knows about storage.

```mermaid
flowchart LR
    UI["React components<br/>src/components"] --> D["Pricing rules<br/>src/domain<br/>(pure functions)"]
    UI --> S["Storage<br/>src/storage"]
    S --> D
    S --> L[("Browser<br/>localStorage")]
```

| Folder            | What's in it                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain/`     | Products, pricing (`calculateLine`, `calculateQuote`) and quote line helpers (`addLine`, `updateQuantity`, `removeLine`, `parseQuantity`). Pure functions with tests. |
| `src/storage/`    | `saveQuote`, `listQuotes`, `deleteQuote`. The only file that touches localStorage, so moving to a database means changing this file only.                             |
| `src/components/` | The UI: add form, lines table, totals, notes, saved quotes list, confirm dialog.                                                                                      |
| `src/utils/`      | Money and date formatting.                                                                                                                                            |

**Tests:** 55 tests in 4 files cover the pricing rules, quote lines, storage and money formatting. The UI was tested by hand in the browser for each pull request (details in each PR).

## Decisions

| Decision                                                       | Why                                                                                                                                                        |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Money is stored in whole cents** (`2499` = $24.99)           | Avoids floating-point errors like `0.1 + 0.2 = 0.30000000000000004`. Cents turn into dollars only for display.                                             |
| **"100 or more" includes exactly 100**                         | 100 units gets the discount, 99 does not. Tested at 99, 100 and 101.                                                                                       |
| **Adding the same product merges into one line**               | The rule counts units "of one product", so 60 + 60 = 120 gets the discount.                                                                                |
| **The discount is rounded once per line, to the nearest cent** | `Math.round(subtotal × 10 / 100)`. The quote total is the sum of the line totals, so it always matches the table.                                          |
| **Quantity: whole number from 1 to 100,000**                   | Rejects `0`, `-1`, `2.5`, `1e2` and empty input. The upper limit catches typos.                                                                            |
| **Totals are calculated, not stored, while editing**           | `App` keeps one piece of state (the lines). Totals are recalculated on every render, so they can't drift out of sync.                                      |
| **Saved quotes are snapshots**                                 | Names, prices and totals are copied at save time, so changing prices or the discount rule later won't change old quotes.                                   |
| **Notes are one free-text field**                              | Covers pickup details, delivery, PO numbers and customer names without date validation. Structured fields can come once real users show which ones matter. |
| **Delete asks first; save doesn't**                            | Only destructive actions get a confirmation. The dialog uses the native `<dialog>` element, so focus, Esc and the backdrop work without a library.         |
| **Plain CSS, no UI library**                                   | The brief values clear code over looks. A component library would add Tailwind and several packages for one page.                                          |

**Limits to know about:** saved quotes live in the browser's localStorage, so each browser has its own list, and clearing browser data removes them. Products and prices are hard-coded sample data. Prices are in US dollars.

## What I'd do next

1. **Move saved quotes to a database** (e.g. Supabase) so they're shared across devices and the team. Only `src/storage/quoteStorage.ts` would change.
2. **Let admins manage the product catalog** (add, edit, archive products) instead of a hard-coded file. Quote lines already copy the name and price, so catalog changes won't affect saved quotes.
3. **Soft delete with undo.** In a database, mark quotes as deleted (`deleted_at`, who deleted it) instead of removing them, for an audit trail. Replace the confirm dialog with an "Undo" toast.
4. **Customer details and structured pickup or delivery fields**, once it's clear which fields salespeople actually use.
5. **Edit saved quotes**, and export a quote as a PDF or email it to the customer.
6. **More pricing rules:** taxes and more discount tiers.
7. **Component tests** (React Testing Library) for the form and table, in addition to the logic tests.

## Where AI helped

I used **Claude Code** (Anthropic's AI coding assistant) throughout.

- **Claude Code wrote most of the code and tests**, step by step, from my plan.
- **I made the decisions:** I chose the stack and the product list, and set the workflow (one branch and pull request per step, with CI on each). I decided what to build and what to leave out: delete, notes and the custom confirm dialog are in; a product catalog editor and a save confirmation are out.
- **I reviewed, ran and tested every pull request myself before merging.** I can explain every file.

## License

[MIT](LICENSE)
