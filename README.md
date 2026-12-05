# Athenaeum — Campus Library Management Portal

A React + Vite frontend showcase project for a college library management system using local JSON files in `mock_storage/` as a lightweight mock database.

## Features

- **Student Authentication (`mock_storage/user_creds.json`)**:
  - **Sign In** with existing accounts (pre-seeded demo credentials: `sujal123@wit.com` / `12345` with masked password input & one-click demo fill).
  - **Sign Up** to register new student accounts with auto-generated unique student IDs (`STU-1004`, etc.) persisted directly to `mock_storage/user_creds.json`.
- **Book Catalog & Inventory (`mock_storage/books.json`)**:
  - Add new books with auto-assigned unique IDs (`BK-1010`, etc.), cover color themes, shelf locations, ISBN, and stock quantities.
  - Edit existing book details or delete books without active loans.
  - Inspect full book details and active borrower tables.
- **Configurable Fuzzy Search (Levenshtein Edit Distance)**:
  - Search across title, author, category, ID, and ISBN with a live **Edit Distance (`d ≤ 0..5`)** slider so typos like `Algortihms` or `Feynmn` still surface relevant books with match badges.
- **Borrowing Cart, Checkout & Student Shelf**:
  - Add available books to the slide-over cart, adjust quantities, and confirm checkout.
  - Checking out reduces library stock in `books.json` and records the student + quantity in `borrowers`.
  - View **My Borrowed** books (with quantity, issue date, due date) and return 1 or all copies anytime.
- **Mock JSON DB Inspector**:
  - Live in-app viewer of `mock_storage/books.json` and `mock_storage/user_creds.json` (with passwords masked).

## Running Locally

```bash 
cd /home/sujal/Documents/library-management-app
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). During `npm run dev`, a lightweight Vite dev middleware reads and writes directly to `mock_storage/user_creds.json` and `mock_storage/books.json`.
