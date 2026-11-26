# Skill Swap — A Real-World AI-Assisted Peer-to-Peer Skill Exchange Platform

Skill Swap is a production-grade, full-stack peer-to-peer learning and skill exchange platform built on the philosophy that **everyone knows something that someone else wants to learn**.

Instead of paying for expensive courses or one-way tutorials, users exchange their existing expertise (e.g. Python, Graphic Design, Spanish, SQL) in reciprocal or complementary knowledge partnerships.

---

## 🌟 Key Highlights & Architectural Features

- **Explainable Matching Engine**: Multi-dimensional compatibility scoring prioritizing **reciprocal matches** (both participants learn from each other) followed by complementary one-way mentoring. Every match includes a transparent, plain-English breakdown of why the recommendation was generated.
- **Persistent SQL Storage**: Normalized SQLite database managed through **Prisma ORM** (`prisma/dev.db`). Real foreign keys, cascade rules, and ACID transactions survive server restarts and browser refreshes.
- **Complete Request Workflow**: End-to-end exchange proposal lifecycle: `PENDING` ➔ `ACCEPTED` / `REJECTED` / `CANCELLED` ➔ `COMPLETED`.
- **Private One-on-One Messaging**: Protected 1-to-1 conversation view with real-time Socket.io dispatch, auto-polling fallback, read receipts, and timestamps.
- **Learning Session Scheduler**: Propose and confirm structured learning sessions with titles, agendas, dates, start/end times, meeting links (Online or In-Person), and automated time-conflict prevention.
- **Trust, Feedback & Verified Reviews**: 1–5 star ratings and written reviews permitted exclusively after an exchange is marked completed. Average ratings and swap counts update dynamically on public profiles.
- **Real-Time Notification Center**: Real event notifications for incoming requests, accepted swaps, incoming messages, session confirmations, and reviews with unread counters and badge alerts.
- **Trust & Safety Controls**: User blocking, content reporting queue, community guidelines, and granular profile privacy toggles (hide location or schedule).
- **Administrative Portal**: Role-based access control (`role === 'ADMIN'`), real-time platform metrics, member search & suspension, skill taxonomy management, and moderation queue.
- **End-to-End Test Suite**: Complete automated integration test validating all 19 steps of the realistic user journey from student registration to reciprocal matching, exchange, session, completion, and review.

---

## 📁 Project Directory Structure

```
skill-swap/
├── package.json                 # Root scripts, server dependencies, build orchestration
├── tsconfig.json                # Server TypeScript configuration
├── .env.example                 # Environment variable template
├── .env                         # Active configuration
├── prisma/
│   ├── schema.prisma            # Normalized relational database schema
│   └── dev.db                   # Persistent SQLite database file
├── server/
│   └── src/
│       ├── index.ts             # Express HTTP & Socket.io server entry point
│       ├── config.ts            # Environment and secret configuration
│       ├── prisma.ts            # Singleton Prisma Client instance
│       ├── middlewares/
│       │   ├── auth.ts          # JWT bearer token & role-based access middleware
│       │   └── errorHandler.ts  # Centralized error handler
│       ├── services/
│       │   ├── skillNormalizer.ts   # Synonym resolution & token similarity
│       │   ├── matchingEngine.ts    # Explainable recommendation engine
│       │   └── notificationService.ts # Real-time event notifications
│       ├── routes/
│       │   ├── auth.ts          # Register, Login, Me, Forgot/Reset password, Deactivate
│       │   ├── users.ts         # Profiles, Avatars, Block/Unblock, Reports
│       │   ├── skills.ts        # Categories, Offered/Wanted skills CRUD
│       │   ├── match.ts         # Recommendations & Community discovery
│       │   ├── requests.ts      # Exchange requests workflow
│       │   ├── messages.ts      # Private conversations & messages
│       │   ├── sessions.ts      # Learning sessions & conflict checking
│       │   ├── reviews.ts       # Ratings & verified reviews
│       │   ├── notifications.ts # In-app notification center
│       │   └── admin.ts         # User moderation, reports, analytics
│       └── seed/
│           └── seed.ts          # Demonstration seed data & admin bootstrap
├── client/                      # React 18 + TypeScript + Vite + Tailwind CSS frontend
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx              # React Router routing & layout wrappers
│   │   ├── index.css            # Tailwind directives & typography
│   │   ├── api/
│   │   │   └── client.ts        # Axios API client with automatic auth headers
│   │   ├── context/
│   │   │   ├── AuthContext.tsx  # Authentication state & profile synchronization
│   │   │   └── NotificationContext.tsx # Real-time notifications & sockets
│   │   ├── components/
│   │   │   ├── Navbar.tsx       # Desktop & mobile navigation, notification drawer
│   │   │   ├── Footer.tsx       # Platform footer & guideline links
│   │   │   ├── RecommendationCard.tsx # Explainable partner card & swap trigger
│   │   │   ├── RequestModal.tsx # Propose skill swap modal
│   │   │   ├── SessionModal.tsx # Propose learning session modal
│   │   │   ├── ReviewModal.tsx  # Rating & review modal
│   │   │   └── ReportModal.tsx  # Community report modal
│   │   └── pages/
│   │       ├── LandingPage.tsx          # Public landing page
│   │       ├── ExploreSkillsPage.tsx    # Category & skill exploration
│   │       ├── HowItWorksPage.tsx       # 5-step exchange guide
│   │       ├── CommunityGuidelinesPage.tsx # Safety standards & code of conduct
│   │       ├── LoginPage.tsx            # Login with 1-click Demo credentials
│   │       ├── RegisterPage.tsx         # User registration
│   │       ├── ForgotPasswordPage.tsx   # Password recovery token request
│   │       ├── ResetPasswordPage.tsx    # Password reset with recovery token
│   │       ├── OnboardingPage.tsx       # Guided 4-step profile setup wizard
│   │       ├── DashboardPage.tsx        # Personalized learner dashboard
│   │       ├── DiscoverPage.tsx         # Search & filter community directory
│   │       ├── ManageSkillsPage.tsx     # Add/edit/delete teaching & learning skills
│   │       ├── RequestsPage.tsx         # Incoming, Sent, Active & Completed tabs
│   │       ├── MessagesPage.tsx         # Private 1-on-1 chat interface
│   │       ├── SessionsPage.tsx         # Learning sessions scheduling calendar
│   │       ├── ProfilePage.tsx          # Public user profile & review list
│   │       ├── EditProfilePage.tsx      # Profile editing, privacy & security
│   │       ├── NotificationsPage.tsx    # Full notification history center
│   │       └── AdminDashboardPage.tsx   # Admin metrics, user moderation & reports
└── scripts/
    └── test-e2e.ts              # Full 19-step automated end-to-end integration test
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node.js v20.20.2)
- **npm**: v9+

### 2. Installation
From the project root:
```bash
# Install root & server dependencies
npm install

# Install client dependencies
npm --prefix client install
```

### 3. Database Initialization & Seeding
Initialize the SQLite schema and populate the database with categories and demo accounts:
```bash
# Push schema to SQLite (prisma/dev.db)
npx prisma db push

# Seed realistic demo users, active exchanges, sessions, and reviews
npm run seed
```

### 4. Running the Application

#### Production Mode (Single Port):
Build the frontend and start the combined production server:
```bash
npm run build
npm run db:deploy
npm run start
```
The full application will be live at **http://localhost:5000**.

#### Development Mode (Concurrently):
```bash
npm run dev
```
- Frontend (Vite with hot reload): **http://localhost:5173**
- Backend API (Express & Socket.io): **http://localhost:5000**

#### Netlify + Railway:
Netlify hosts the Vite client, while Railway hosts the Express API, Socket.io server, and persistent SQLite data. Configure `VITE_API_ORIGIN` in Netlify with the Railway service origin, and set `CLIENT_URL`, `JWT_SECRET`, `DATABASE_URL=file:/data/skillswap.db`, and `UPLOADS_DIR=/data/uploads` on Railway. Attach a persistent volume at `/data`. The Railway deployment initializes the schema and seeds demo users on an empty database; it does not create the published default admin account.

The public frontend is available at [skill-swap-20261119-harani.netlify.app](https://skill-swap-20261119-harani.netlify.app).

---

## 👥 Demonstration User Accounts

All demo accounts are pre-seeded with skills, profiles, and initial interactions:

| Role / Name | Email | Password | Primary Skills Offered | Primary Skills Wanted |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin@skillswap.local` | `AdminPassword123!` | Platform Administration | — |
| **Alex Rivera** | `alex@example.com` | `Password123!` | Python, React | Graphic Design, UI/UX |
| **Elena Rostova** | `elena@example.com` | `Password123!` | Graphic Design, UI/UX | Python |
| **Marcus Chen** | `marcus@example.com` | `Password123!` | Data Science, SQL | Conversational Spanish |
| **Sofia Patel** | `sofia@example.com` | `Password123!` | Conversational Spanish | Data Science |
| **Liam Johnson** | `liam@example.com` | `Password123!` | Digital Photography | Acoustic Guitar |
| **Chloe Davis** | `chloe@example.com` | `Password123!` | Acoustic Guitar | Digital Photography |

> **Tip**: On the **Sign In** page (`/login`), click any of the "Quick Demo Accounts" pill buttons to autofill and test immediately!

---

## 🧪 Automated Testing (19-Step User Journey)

Skill Swap includes an automated test verifying the complete user journey from Section 22 of the specification:

```bash
npm test
```

### Verified Journey Steps:
1. Student A registers (`studenta_test@skillswap.local`).
2. Student A sets up bio, format, and availability.
3. Student A adds **Python** as a teaching skill.
4. Student A adds **Graphic Design** as a learning interest.
5. Student B registers (`studentb_test@skillswap.local`).
6. Student B adds **Graphic Design** as a teaching skill.
7. Student B adds **Python** as a learning interest.
8. The recommendation engine computes a **100% Reciprocal Match** with explainability.
9. Student A inspects Student B's public profile.
10. Student A sends an exchange request to Student B.
11. Student B receives an in-app notification in their notification center.
12. Student B accepts the exchange; private conversation is initialized.
13. Both students exchange messages in private chat.
14. Student A proposes a learning session (*"Foundations of Layout & Typography"*).
15. Student B confirms the session.
16. The session appears in both accounts' upcoming sessions list.
17. The exchange is marked completed.
18. Both participants submit written feedback and 5-star ratings.
19. Verified reviews and exchange counts update accurately on both public profiles.

---

## 🔒 Security & Privacy Practices

- **Password Security**: Passwords hashed using `bcryptjs` with 10 salt rounds. Plaintext passwords are never persisted or logged.
- **Data Protection**: Sensitive properties (`passwordHash`, `email`, `resetPasswordToken`) are stripped from public profile API responses.
- **Privacy Controls**: Users can toggle `hideLocation` and `hideAvailability` to restrict public profile visibility.
- **Relational Integrity**: Deleting an account or entity safely cascades or nullifies references without orphaned records.
- **Role-Based Authorization**: Administrative routes enforce `role === 'ADMIN'` on the server side via `requireAdmin` middleware.

---

## 📄 License
MIT License. Built for real-world peer-to-peer educational communities.

