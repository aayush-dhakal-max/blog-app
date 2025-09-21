# React + Laravel Blog (Assessment 3)

GitHub: https://github.com/Vyendala951/react-blog-my

Quick: React + TypeScript frontend (Vite) + Laravel backend (Sanctum token auth). Frontend talks to API at `http://localhost:8000/api`.

## Prerequisites

- Node.js and npm
- PHP , Composer
- MySQL

---

## Backend (Laravel) - quick start

1. Clone & install:
   ```bash
   git clone https://github.com/Vyendala951/my-blog-app-2.git
   cd my-blog-app-2
   composer install
   cp .env.example .env
   ```
2. Edit `.env` DB settings.
   ```
   Put_DB_Name
   ```
3. Generate key, migrate & seed:
   ```bash
   php artisan key:generate
   php artisan migrate --seed
   ```
4. Serve API:
   ```bash
   php artisan serve --port=8000
   ```

Seeded admin (example):  
`admin@example.com` / `password`

---

## Frontend (React + TS) - quick start

1. Clone & install:
   ```bash
   git clone https://github.com/Vyendala951/react-blog-my.git
   cd react-blog-my
   npm install
   ```
2. Create `.env` with API base:
   ```
   VITE_API_BASE=http://localhost:8000
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```
   Open the Vite URL (usually `http://localhost:5173`).
