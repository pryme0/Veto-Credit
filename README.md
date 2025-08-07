Credit Veto – Credit Dispute Management Platform

A full-stack credit dispute management platform built with NestJS, Next.js, PostgreSQL, and Redis. This platform allows users to manage their credit profiles, raise disputes, and generate AI-powered dispute letters.
🏗️ Architecture

    Backend: NestJS (TypeScript) with PostgreSQL and Redis

    Frontend: Next.js (React) with TypeScript

    Database: PostgreSQL for persistent data

    Cache: Redis for session management and caching

    Authentication: JWT-based with refresh tokens

    AI Integration: OpenAI API (with fallback to mock responses)

🚀 Quick Start
🔧 Prerequisites

    Docker

    Docker Compose

    Node.js 18+ (for local development)

🐳 Starting with Docker (Recommended)

    Clone the repository

git clone <repository-url>
cd CreditVeto

Use the provided script to start the project

./run.sh

This will:

    Verify Docker is running

    Copy .env.example to .env if it doesn't exist

    Build and start all containers with Docker Compose

    Wait for services to be ready

Access the app:

    🖥️ Frontend: http://localhost:3000

    🛠️ Backend API: http://localhost:3001

    📚 API Docs: http://localhost:3001/api/docs

    🐘 PostgreSQL: localhost:5432

    🧠 Redis: localhost:6379

Stop the app

docker-compose down

View logs

    docker-compose logs -f

🧪 Local Development (Without Docker)
Backend

cd backend
npm install
npm run start:dev

Frontend

cd frontend
npm install
npm run dev

Start database and Redis

docker-compose up postgres redis -d

👥 Sample User Credentials
Regular Users

    Email: user@example.com | Password: password123

    Email: john@example.com | Password: password123

Admin Users

    Email: admin@example.com | Password: admin123

    Email: manager@example.com | Password: admin123

🧪 Mock Credit Data

The platform includes realistic mock credit data with:

    Credit scores ranging from 580–850

    Account types: credit cards, loans, mortgages

    Statuses: open, closed, delinquent

    Payment history and balances

🔧 Features
✅ Core

    JWT-based authentication with refresh tokens

    Role-based access control (user/admin)

    Credit profile and dispute management

    AI-powered dispute letter generation

    Dockerized full-stack app

🎯 Bonus

    Real-time WebSocket updates

    PDF letter export

    Modular credit provider adapter

📁 Project Structure

CreditVeto/
├── backend/                 # NestJS API
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── frontend/                # Next.js frontend
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml       # Orchestrates all services
├── run.sh                   # Start script
├── .env.example             # Sample environment file
└── README.md                # This file

🔐 API Endpoints
Auth

    POST /auth/login

    POST /auth/register

    POST /auth/refresh

    POST /auth/logout

Credit

    GET /credit-profile/:userId

    GET /credit-profile/:userId/accounts

Disputes

    POST /disputes/create

    GET /disputes/history

    PUT /disputes/:id/status

    GET /disputes/:id

AI

    POST /ai/generate-letter

    POST /ai/export-pdf

🛠 Development Utilities
Run tests

# Backend

cd backend && npm run test

# Frontend

cd frontend && npm run test

Run linting

cd backend && npm run lint
cd frontend && npm run lint

Run DB migrations

cd backend
npm run migration:generate
npm run migration:run

🛡️ Security Features

    JWT + refresh token handling

    Role-based access

    Input validation & sanitization

    Rate limiting

    Secure password hashing

🚀 Performance Optimizations

    Redis caching

    PostgreSQL connection pooling

    Frontend code splitting

    API compression

🤝 Contributing

    Fork the repo

    Create a feature branch

    Commit changes with context

    Push and submit a PR

📄 License

MIT License
🆘 Support

If you need help, please open an issue on GitHub.
