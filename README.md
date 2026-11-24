<img width="800" height="360" alt="ezgif-64d18ba39b192909" src="https://github.com/user-attachments/assets/a390f691-ce09-4dca-9ca3-69674e086888" />




## Project Structure

```text
.
├── frontend/       # React + TypeScript + Vite client application
├── backend/
│   ├── php-api/    # PHP 8.3 REST API (MongoDB + Redis)
│   └── rust-chat/  # Rust Axum real-time chat service
├── infra/          # Nginx gateway and MongoDB replica set init
├── design/         # Design source files (Figma and PDF exports)
└── docs/           # Project specifications and UI documentation
```

## Frontend Development

```bash
cd frontend
npm install
npm run dev
```

## Backend Development

```bash
cp .env.example .env
docker compose up --build -d
docker compose exec php-api php scripts/seed_mongo.php
```

