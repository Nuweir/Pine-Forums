<img width="800" height="360" alt="ezgif-64d18ba39b192909" src="https://github.com/user-attachments/assets/a390f691-ce09-4dca-9ca3-69674e086888" />




## Project Structure

```text
.
├── frontend/                  # React + TypeScript + Vite client (iOS/macOS 26 Tahoe UI)
│   ├── public/assets/         # Light & Dark Pine Forums logos + MSW worker
│   └── src/
│       ├── api/               # REST & real-time API client layer
│       ├── components/        # avatar/, comments/, feed/, icons/, layout/, modals/, ui/
│       ├── context/           # Global AppContext state
│       ├── mocks/             # MSW browser mocks for standalone dev
│       ├── pages/             # Route views (Feed, Community, Post, Profile, ModTools, etc.)
│       └── utils/             # Apple spring physics (appleMotion.ts) & formatters
├── backend/
│   ├── php-api/               # PHP 8.3 REST API (MongoDB + Redis)
│   └── rust-chat/             # Rust Axum real-time chat service
├── infra/                     # Nginx gateway and MongoDB replica set init
├── design/                    # Design source files (Figma, PDF exports, and brand logos)
├── docs/                      # Architecture proposals, project specs, and UI docs
├── docker-compose.yml         # Full-stack local orchestration
└── FEATURES.md                # Feature checklist & implementation overview
```

## Frontend Development

```bash
cd frontend
npm install
npm run dev
npm run build
npm run lint
```

## Backend Development

```bash
cp .env.example .env
docker compose up --build -d
docker compose exec php-api php scripts/seed_mongo.php
```

