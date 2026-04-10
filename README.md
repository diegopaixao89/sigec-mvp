# SIGEC — Sistema de Gestão de Condomínio (MVP)

MVP full-stack de sistema de gestão de condomínio. Backend em **Node.js + Fastify + Prisma** (SQLite) e frontend em **Vite + React + TypeScript** com FullCalendar. Containerizado com Docker Compose.

![CI](https://github.com/diegopaixao89/sigec-mvp/actions/workflows/ci.yml/badge.svg)

---

## Screenshots

> Dashboard principal com calendário de reservas

![Dashboard com calendário](docs/screenshots/dashboard.png)

> Tela de login

![Login](docs/screenshots/login.png)

---

## Arquitetura

```
┌─────────────────────────────────────┐
│           Docker Compose            │
│  ┌──────────────┐ ┌──────────────┐  │
│  │  web/:5173   │ │ server/:4000 │  │
│  │  React+Vite  │ │   Fastify    │  │
│  └──────┬───────┘ └──────┬───────┘  │
│         │   REST + WS    │          │
│         └────────────────┘          │
│                   │                 │
│           ┌───────┴──────┐          │
│           │  SQLite (ORM)│          │
│           │    Prisma    │          │
│           └──────────────┘          │
└─────────────────────────────────────┘
```

**Padrão:** REST API + SPA (Single Page Application), monorepo com backend e frontend independentes containerizados via Docker Compose.

---

## Estrutura de pastas

```
sigec-mvp/
├── docker-compose.yml
├── server/                          # Node.js + Fastify (API REST)
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma            # Models do banco
│   │   └── seed.ts                  # Dados iniciais (admin + recursos)
│   └── src/
│       ├── index.ts                 # Entry point, plugins, middleware JWT/WS
│       └── routes/
│           ├── auth.ts              # POST /auth/login + /auth/register
│           ├── bookings.ts          # GET/POST /bookings + WebSocket
│           ├── parking.ts           # GET/POST /parking
│           ├── regulation.ts        # GET/POST /regulation (MANAGER only)
│           └── incidents.ts         # GET/POST /incidents
└── web/                             # React + Vite (frontend)
    ├── Dockerfile
    ├── index.html
    ├── package.json
    └── src/
        ├── main.tsx
        ├── App.tsx                  # Roteamento (token → Dashboard ou Login)
        └── pages/
            ├── Login.tsx            # Formulário de autenticação
            └── Dashboard.tsx        # Calendário + regulamento + vagas
```

---

## Stack tecnológica

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Backend | Node.js + Fastify | 4.28.1 |
| ORM/DB | Prisma + SQLite | 5.18.0 |
| Auth | JWT (`@fastify/jwt`) + bcrypt | 9.0.1 |
| Validação | Zod | 3.23.8 |
| Real-time | `@fastify/websocket` | 10.0.1 |
| Frontend | React + Vite | 18.3.1 / 5.4.1 |
| Calendário | FullCalendar | 6.1.15 |
| HTTP Client | Axios | 1.7.2 |
| Deploy | Docker + Docker Compose | — |
| Linguagem | TypeScript (fullstack) | 5.5.4 |

---

## Banco de dados (modelos Prisma)

| Model | Campos principais |
|-------|------------------|
| **User** | name, email, password (hashed), role (RESIDENT/MANAGER), apartment |
| **Resource** | Áreas comuns (Salão de Festas, Churrasqueira) |
| **Booking** | resourceId, start, end — com constraint de overlap (unique + transação) |
| **ParkingSpot** | owner, number, contact, active |
| **Regulation** | content, updatedBy (userId) |
| **Incident** | title, description, userId |

---

## Funcionalidades implementadas

| Feature | Status | Detalhes |
|---------|--------|----------|
| Autenticação JWT + 2 roles | ✅ | Login/register, bcrypt, token em localStorage |
| Reservas de áreas comuns | ✅ | FullCalendar (mês + grade horária) |
| Prevenção de double-booking | ✅ | SQL overlap check + unique constraint + Prisma transaction |
| Vagas de garagem | ✅ | Listagem pública + cadastro por moradores |
| Regulamento | ✅ | Leitura por todos + atualização restrita ao MANAGER |
| Ocorrências | ✅ | Moradores criam; MANAGER vê todas |
| Controle de acesso por role | ✅ | Middleware `isManager` nas rotas protegidas |
| WebSocket (real-time) | 🟡 | Infra pronta (`@fastify/websocket`); broadcast não implementado |

---

## Como rodar (Docker)

```bash
# 1. Clone e vá para o diretório
cd sigec-mvp

# 2. Crie o .env no server (pode copiar do exemplo)
cp server/.env.example server/.env

# 3. Suba os containers
docker compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:4000

---

## Como rodar sem Docker (dev)

**Backend:**
```bash
cd server
cp .env.example .env
npm i
npx prisma migrate dev --name init
npm run dev
```

**Frontend:**
```bash
cd web
npm i
npm run dev
```

---

## Usuário seed (admin padrão)

| Campo | Valor |
|-------|-------|
| Email | admin@sigec.local |
| Senha | admin123 |
| Role | MANAGER |

Recursos criados no seed: **Salão de Festas** e **Churrasqueira**.

---

## Limitações conhecidas (MVP)

1. **WebSocket broadcast** não finalizado (placeholder no código)
2. **SQLite** — para produção, trocar por Postgres atualizando `schema.prisma` e `.env`
3. **Sem testes automatizados**
4. **Sem notificações por e-mail**
5. **CSS inline** no frontend (sem design system)
6. **Sem documentação de API** (implícita no código das rotas)

---

## Para produção

- Trocar SQLite por Postgres: atualizar `datasource` em `schema.prisma` e `DATABASE_URL` no `.env`
- Adicionar proxy reverso (Nginx) na frente dos containers
- Implementar broadcast WebSocket nas rotas de booking
- Configurar variáveis de ambiente seguras (`JWT_SECRET` forte)
