# SplitLedger (Angular 21) — Project Structure, `src/` Code & Output

## 1. Project Structure

```text
c:\Expense Splitter\
├── angular.json
├── package.json
├── tsconfig.json
├── tsconfig.app.json
└── src/
    ├── index.html
    ├── main.ts
    ├── styles.css
    └── app/
        ├── app.config.ts
        ├── app.routes.ts
        ├── app.ts / app.html
        ├── models/
        │   └── expense.models.ts
        ├── data/
        │   └── seed-data.ts
        ├── utils/
        │   ├── expense-calculations.ts
        │   └── formatters.ts
        ├── pipes/
        │   └── currency-format.pipe.ts
        ├── services/
        │   └── expense.service.ts
        ├── components/
        │   ├── layout/
        │   │   └── app-shell/
        │   ├── ui/
        │   │   ├── avatar/
        │   │   ├── badge/
        │   │   ├── button/
        │   │   ├── card/
        │   │   ├── empty-state/
        │   │   ├── modal/
        │   │   └── stat-card/
        │   └── expenses/
        │       ├── add-expense-modal/
        │       ├── create-group-modal/
        │       ├── settle-up-modal/
        │       └── expense-item/
        └── pages/
            ├── dashboard/
            ├── groups/
            ├── group-detail/
            ├── expenses/
            ├── settlements/
            └── analytics/
```

## 2. Project Workspace (`package.json` & `angular.json`)

![Workspace Screenshot](images/workspace_screenshot.png)

## 3. `src/` Code Images

### Bootstrap, Routing & Global Styles
![Bootstrap, Routing & Global Styles](images/code/01_bootstrap_routing_styles.png)

### Models & Seed Data
![Models & Seed Data](images/code/02_models_and_seed_data.png)

### Split Calculations, Debt Simplifier & Formatters
![Split Calculations, Debt Simplifier & Formatters](images/code/03_calculations_and_formatters.png)

### ExpenseService (Angular Signals, Computed State & CRUD)
![ExpenseService (Angular Signals, Computed State & CRUD)](images/code/04_expense_service.png)

### AppShell Layout & Reusable UI Components
![AppShell Layout & Reusable UI Components](images/code/05_layout_and_ui_components.png)

### ExpenseItem & AddExpenseModal
![ExpenseItem & AddExpenseModal](images/code/06_expense_item_and_add_modal.png)

### CreateGroupModal & SettleUpModal
![CreateGroupModal & SettleUpModal](images/code/07_group_and_settle_modals.png)

### DashboardPage, GroupsPage & GroupDetailPage
![DashboardPage, GroupsPage & GroupDetailPage](images/code/08_dashboard_groups_detail_pages.png)

### ExpensesPage, SettlementsPage & AnalyticsPage
![ExpensesPage, SettlementsPage & AnalyticsPage](images/code/09_expenses_settlements_analytics_pages.png)

## 4. Output Images

### 1. Overview Dashboard (/)
![1. Overview Dashboard (/)](images/output/01_dashboard_overview.png)

### 2. Add Shared Expense Modal
![2. Add Shared Expense Modal](images/output/02_add_expense_modal.png)

### 3. Shared Groups (/groups)
![3. Shared Groups (/groups)](images/output/03_shared_groups.png)

### 4. Group Detail — Expenses
![4. Group Detail — Expenses](images/output/04_group_detail_expenses.png)

### 5. Group Detail — Balances
![5. Group Detail — Balances](images/output/05_group_detail_balances.png)

### 6. Expenses Ledger (/expenses)
![6. Expenses Ledger (/expenses)](images/output/06_expenses_ledger_expanded.png)

### 7. Settle-Up Center (/settlements)
![7. Settle-Up Center (/settlements)](images/output/07_settlements_center.png)

### 8. Insights & Analytics (/analytics)
![8. Insights & Analytics (/analytics)](images/output/08_analytics_insights.png)
