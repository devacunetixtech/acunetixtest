# Personal Finance Tracker

A simple React application for tracking income and expenses with categorization, filtering, and CSV export.

## Features

✅ Add income and expense transactions with amount, date, category, and notes  
✅ Custom categories for income and expenses  
✅ Filter by type, category  
✅ Sort by date or amount  
✅ Export transactions to CSV  
✅ Data persistence with localStorage  
✅ Responsive design

## Setup

```bash
npm install
npm run dev
```

## Usage

### Add Transaction
1. Select Income or Expense
2. Enter amount, date, category
3. Add optional notes
4. Click "Add Income" or "Add Expense"

### Add Category
1. Select type (Income/Expense)
2. Enter category name
3. Click "Add"

### Filter & Sort
- Use dropdowns to filter by type and category
- Sort by date or amount

### Export
- Click "Export CSV" to download all transactions

## Tech Stack

- React 18 + Vite
- Tailwind CSS
- PapaCSV (CSV export)
- LocalStorage (data persistence)

## Built for Web3Bridge Cohort XIII