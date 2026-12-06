# SplitLedger — Shared Expense Splitter (Angular 21)

A modern, responsive shared expense tracking and debt settlement web application built with **Angular 21**, **TypeScript**, **Angular Signals**, **Standalone Components**, and **Angular Router**.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm start

# 3. Open in browser
# Visit http://localhost:4200
```

To create an optimized production build:
```bash
npm run build
```

---

## Key Features

- **Multi-Group Workspaces**: Organize expenses across trips, flatmates, dinners, and events.
- **3 Flexible Split Modes**:
  - **Equal Split**: Divide bills equally with automated penny rounding reconciliation.
  - **Exact Amounts**: Allocate specific currency values per participant with live balance validation.
  - **Percentage Split**: Allocate custom percentages with real-time total share calculation.
- **Smart Debt Simplification**: Built-in minimum-cash-flow algorithm that compresses circular debts into the minimum number of repayment transfers.
- **Member Perspective Switcher**: Switch views (*"Viewing as"*) to check personalized net balances (*"Owed to you"* vs *"You owe"*).
- **Multi-Currency Support**: Instant currency switching between `₹ INR`, `$ USD`, `€ EUR`, and `£ GBP`.
- **Search & CSV Export**: Filter expenses by search query, group, category, or payer, and export to CSV in one click.
- **Persistent Storage**: All groups and expenses auto-save to `localStorage` with a 1-click **Reset Demo Dataset** button.

---

## Tech Stack

- **Frontend**: Angular 21 (Standalone Components, Signals, `@if`/`@for` control flow)
- **Language**: TypeScript 5.9 (Strict Mode)
- **Routing**: `@angular/router`
- **Icons**: `lucide-angular`
- **Styling**: Global CSS Design Tokens + Scoped Component CSS
