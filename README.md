# AI-Powered Final Year Project Mentor Platform

> **SRS v1.0 Baseline Compliant • 100% Free Cloudflare Serverless Stack**  
> Built with **React 18 + Vite + Tailwind CSS**, **Cloudflare Workers (Hono TypeScript)**, and **Cloudflare D1 (Serverless SQLite)**.

---

## 📌 Executive Summary

This platform satisfies all functional and non-functional requirements specified in the **AI-Powered Final Year Project Mentor Platform Software Requirements Specification (SRS v1.0)**. It guides undergraduate and postgraduate students from project ideation to final thesis defense, providing structured AI mentorship, feasibility assessment, automated 14-week milestone planning, Kanban task tracking, dynamic SRS/thesis outline generation, and formal faculty mentor reviews.

---

## ⚡ The 100% Free Cloudflare Architecture

This project was specifically designed to operate with **$0 cloud expenditure** by leveraging Cloudflare's generous free tiers:

| Component | Technology | Free Tier Allocation | Responsibility |
|---|---|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons | Unlimited bandwidth & static requests on **Cloudflare Pages** | Interactive responsive UI (desktop, tablet, mobile) |
| **Backend API** | **Cloudflare Workers** + Hono (TypeScript) | **100,000 requests/day**, 10ms CPU/req, global edge routing | High-speed RESTful API, authentication, rate limiting |
| **Database** | **Cloudflare D1** (Serverless SQLite) | **5,000,000 reads/day**, 100,000 writes/day, 5 GB storage | Relational persistence, foreign keys, version history, audit logs |
| **AI Inference** | **Cloudflare Workers AI** (`@cf/meta/llama-3.1-8b-instruct`) | **10,000 neurons/day** (~100-200 queries/day) + Local Adapter | Idea refinement, feasibility matrix, planning, context chat |

---

## 🚀 Key Modules & SRS Features Implemented

1. **Authentication & Role-Based Access Control (FR-001 – FR-004)**
   - Roles: `Student`, `Faculty Mentor`, `Administrator`.
   - Web Crypto HMAC SHA-256 tokens (lightweight, zero node binary dependencies).
   - 1-Click Instant Demo Login buttons for fast presentation and evaluation.

2. **Project Setup Wizard (FR-005, FR-007 – FR-010)**
   - **Step 1: Concept & Domain** intake.
   - **Step 2: AI Idea Refinement** generating formal problem statement, objectives, scope, and clarifying questions.
   - **Step 3: Feasibility Matrix** evaluating 14-week timeline, prerequisite skills, hardware/dataset availability, and risks with mitigations.
   - **Step 4: Tech Stack Advisor** recommending cost-free stacks with rationales and trade-offs.

3. **Project Workspace & Kanban Task Board (FR-011 – FR-014)**
   - Automatically generates structured 4-phase project plans with milestones.
   - 4-column Kanban board: `To Do`, `In Progress`, `Blocked`, and `Done`.
   - Real-time status toggling, priority badges (`Low`, `Medium`, `High`, `Urgent`), and milestone linking.
   - Progress dashboard tracking completion percentage, overdue tasks, and blockers.

4. **Context-Aware AI Mentor Chat (FR-015, FR-016, FR-024, FR-029)**
   - Conversational assistant with full memory of the current project objectives, domain, and stack.
   - Integrated Retrieval-Augmented Generation (RAG) fetching approved academic standards.
   - Feedback logging (helpful / unhelpful rating) to monitor AI response quality.

5. **SRS & Dissertation Documentation Studio (FR-017 – FR-019)**
   - Auto-generates academic drafts for **Project Proposal**, **Software Requirements Specification (SRS)**, **System Architecture**, **Test Plan**, and **Final Dissertation Outline**.
   - Built-in revision editor and version history tracking.
   - 1-Click Export to **Markdown (`.md`)** and **Print-Ready HTML (`.html`)**.

6. **Faculty Mentorship & Review Hub (FR-021 – FR-023)**
   - Students submit deliverables and SRS drafts directly to assigned supervisors.
   - Mentors review submissions, record comments, and issue formal decisions (`Approved`, `Changes Requested`, `Reviewed`).

7. **Platform Administration & Security Audit (FR-027, FR-028, FR-032)**
   - User account management and role reassignment.
   - RAG knowledge base management.
   - Immutable security and action audit trail.
   - System resource and activity metrics.

---

## 👤 Preloaded Demo Accounts

The local Cloudflare D1 database is pre-seeded with 3 active role accounts:

| Role | Name | Email | Password |
|---|---|---|---|
| **Student (Lead)** | Alex Chen | `student@university.edu` | `password123` |
| **Faculty Mentor** | Dr. Sarah Mitchell | `mentor@university.edu` | `password123` |
| **Administrator** | Prof. Robert Vance | `admin@university.edu` | `password123` |

*Tip: You can switch between roles instantly using the top navigation bar pills.*

---

## 💻 Local Development & Setup

### Prerequisites
- **Node.js**: v20 or v24+
- **Cloudflare Wrangler CLI**: Installed automatically via project dependencies

### 1. Initialize the Local Cloudflare D1 Database
```bash
cd "backend"
npm install
# Execute the SQL schema and seed data into local D1 SQLite:
npx wrangler d1 execute DB --local --file=./schema.sql
```

### 2. Start the Backend Cloudflare Worker
```bash
# Starts local Miniflare worker simulation on port 8787
npx wrangler dev --local --port 8787 --ip 127.0.0.1
```
*Health check endpoint:* `http://127.0.0.1:8787/api/v1/health`

### 3. Start the React Frontend
```bash
cd "../frontend"
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## ☁️ 100% Free Cloudflare Production Deployment

### 1. Create a Remote Cloudflare D1 Database (Free)
```bash
cd backend
npx wrangler d1 create project_mentor_d1
```
*Copy the `database_id` output into `backend/wrangler.toml`:*
```toml
[[d1_databases]]
binding = "DB"
database_name = "project_mentor_d1"
database_id = "<YOUR_DATABASE_ID>"
```

### 2. Execute Migrations on Remote D1
```bash
npx wrangler d1 execute DB --remote --file=./schema.sql
```

### 3. Deploy the Backend Worker to Cloudflare (Free)
```bash
npx wrangler deploy
```
*Cloudflare will return your worker URL: e.g. `https://project-mentor-backend.<your-subdomain>.workers.dev`*

### 4. Deploy Frontend to Cloudflare Pages (Free)
```bash
cd ../frontend
npm run build
npx wrangler pages deploy dist --project-name=project-mentor-frontend
```

---

## 📂 Project Repository Layout

```
web app/
├── backend/                       # Cloudflare Workers Edge Service
│   ├── wrangler.toml              # Worker bindings (D1 SQLite, Workers AI)
│   ├── schema.sql                 # D1 database schema and sample academic seed data
│   ├── package.json               # Hono, Wrangler, TypeScript
│   └── src/
│       ├── index.ts               # Hono entrypoint with CORS, logger & routes
│       ├── types.ts               # Unified TypeScript models & AppContext
│       ├── middleware/
│       │   ├── auth.ts            # Web Crypto HMAC SHA-256 tokens & role guards
│       │   └── rate_limit.ts      # Sliding-window rate limiter
│       ├── services/
│       │   ├── ai_service.ts      # Cloudflare Workers AI (Llama 3.1) & adapter
│       │   └── export_service.ts  # Markdown, HTML & Print exporter
│       └── routes/                # REST endpoints matching Appendix A
│           ├── auth.ts            # /register, /login, /demo-login, /me
│           ├── projects.ts        # CRUD, workspace details, stats
│           ├── ai_mentor.ts       # /refine-idea, /feasibility, /recommend-tech
│           ├── planning.ts        # /generate-plan, /apply-plan, /tasks CRUD
│           ├── chat.ts            # /conversations, /messages, /feedback
│           ├── artefacts.ts       # /artefacts CRUD, versions, /export
│           ├── reviews.ts         # /submit-review, /mentors, /reviews
│           ├── admin.ts           # /users, /audit-logs, /metrics
│           └── health.ts          # /health status check
│
├── frontend/                      # Modern React Application
│   ├── vite.config.ts             # Vite configuration with proxy to port 8787
│   ├── tailwind.config.js         # Tailwind typography & branding
│   └── src/
│       ├── main.tsx               # App entrypoint
│       ├── App.tsx                # Dynamic page routing & layout
│       ├── api/client.ts          # Type-safe API client
│       ├── context/AuthContext.tsx# Authentication state & 1-click role switcher
│       ├── components/            # Navbar, Sidebar, StatusBadge, PriorityBadge
│       └── pages/                 #
│           ├── Landing.tsx        # Public presentation & feature overview
│           ├── Login.tsx          # Sign In / Register / Fast Demo Login
│           ├── Dashboard.tsx      # Overview metrics & project list
│           ├── ProjectWizard.tsx  # 4-step AI Idea Refinement & Setup Wizard
│           ├── ProjectWorkspace.tsx# Comprehensive project hub (Overview, Kanban, AI, Docs, Review)
│           ├── MentorDashboard.tsx# Faculty mentor review center
│           └── AdminConsole.tsx   # User administration, metrics & audit logs
│
└── README.md                      # Complete system guide
```

---

## 📜 Appendix: Verified API Endpoints

All endpoints conform to Appendix A of the SRS:
- `GET  /api/v1/health`: System health & binding verification.
- `POST /api/v1/auth/register`: Create user account.
- `POST /api/v1/auth/login`: Authenticate and receive token.
- `POST /api/v1/auth/demo-login`: 1-click instant demo token.
- `GET  /api/v1/me`: Current user session and unread count.
- `GET  /api/v1/projects`: List user projects.
- `POST /api/v1/projects`: Create project.
- `GET  /api/v1/projects/:id`: Get project details with permissions check.
- `POST /api/v1/projects/:id/refine-idea`: AI Idea Refinement.
- `POST /api/v1/projects/:id/feasibility`: AI Feasibility Evaluation.
- `POST /api/v1/projects/:id/recommend-tech`: AI Technology Recommendations.
- `POST /api/v1/projects/:id/generate-plan`: Generate 14-week milestone plan.
- `POST /api/v1/projects/:id/apply-plan`: Persist plan into milestones & tasks.
- `GET  /api/v1/projects/:id/tasks`: List tasks.
- `POST /api/v1/projects/:id/tasks`: Create task.
- `PATCH /api/v1/tasks/:id`: Update task status/priority.
- `POST /api/v1/conversations/:id/messages`: Ask AI question with project context.
- `GET  /api/v1/projects/:id/artefacts`: List project documents.
- `POST /api/v1/projects/:id/artefacts`: Generate Proposal/SRS/Report outline.
- `POST /api/v1/artefacts/:id/export`: Export to Markdown or HTML.
- `POST /api/v1/projects/:id/submit-review`: Submit project to mentor.
- `POST /api/v1/artefacts/:id/reviews`: Record mentor decision (`approved` / `changes_requested`).
- `GET  /api/v1/admin/metrics`: Platform metrics & usage.
- `GET  /api/v1/admin/audit-logs`: Security audit event log.
