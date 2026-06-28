# StartupOS AI — Operating System for Indian Startups

StartupOS AI is a modern SaaS web application designed to help founders start, build, manage, and scale their startups. It helps entrepreneurs discover government grants, track structural compliance targets, generate custom roadmap tasks, and consult an AI Copilot advisor.

---

## 🌟 Key Features

1. **Founder Command Center (Dashboard)**: Displays startup metrics, Days since setup, profile completion trackers, and actionable recommendations linked to compliance and roadmap steps.
2. **Government Schemes Discovery**: Searchable index of Indian startup grants, seed funds, incubators, patent support, and incentives. Features an **AI Eligibility Matcher** that audits founder state, sector, and stage criteria.
3. **Compliance Checklist**: Stage-grouped checklists for legal and regulatory tasks (founding agreements, DPIIT recognition, GST, trademarks, ROC filings) with deadline alerts.
4. **Interactive Roadmap Generator**: Week-by-week timeline custom-tailored to the startup's stage and industry sector (e.g. SaaS, Fintech, E-commerce, Healthtech).
5. **AI Copilot Advisor**: Chat interface with preset quick-prompts (validation, funding, planner) and conversational history log.
6. **Admin Management Panel**: Dashboard console for administrators to add, edit, or delete schemes, and manage reference materials.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite) + Lucide Icons + custom HSL CSS (Glassmorphism, radial glow styling).
- **Backend**: Node.js + Express API.
- **Database**: MongoDB (Mongoose) with an **Automatic Mock DB Fallback**.
- **Security**: JWT Authentication + Password hashing (Bcrypt).

---

## 🚀 Setup & Execution Guide

### 📦 Prerequisites
- **Node.js** (v16+) installed.
- **MongoDB** (Optional): The application connects to `mongodb://127.0.0.1:27017/startupos` by default. 
  > [!NOTE]
  > **No MongoDB installed?** No problem! If the server fails to connect to MongoDB, it automatically boots in **Demo Mode** using local in-memory storage. All features (registering, toggling compliance, generating roadmaps, adding/deleting schemes as admin, chatting with Copilot) remain 100% functional and interactive.

---

### 📥 1. Installing Dependencies

Install node packages for the backend and frontend.

```bash
# Install Backend dependencies
cd backend
npm install

# Install Frontend dependencies
cd ../frontend
npm install
```

---

### ⚡ 2. Launching Servers

You will run the Express backend and Vite frontend dev servers simultaneously.

#### Start the API Server:
```bash
cd backend
npm run dev
# Server will run at http://localhost:5000
```

#### Start the React client:
```bash
cd frontend
npm run dev
# Client will run at http://localhost:5173 (usually)
```

---

### 🔑 3. Authentication Credentials

The database automatically seeds default records on startup (or on database creation).

#### User Account:
You can register any new account on the register screen to view a fresh founder dashboard:
- Choose your **Industry** (e.g. SaaS, Fintech, E-commerce) and **Stage** (e.g. Idea, MVP, Growth) to see how the roadmap and schemes matching adapt!

#### Admin Account:
To access the protected **Admin Panel** tab, register or log in with an email starting with `admin` (e.g., `admin@startupos.ai` with any password). The backend grants the `admin` role automatically to emails with the `admin` prefix.

---

## 📂 Project Structure

```text
StartupOS/
├── backend/
│   ├── src/
│   │   ├── config/db.js          # MongoDB connector + memory fallback logic
│   │   ├── controllers/
│   │   │   └── controllers.js    # Auth, schemes matching, compliance, roadmap generator, AI chat
│   │   ├── middleware/auth.js    # JWT authorization & role verification
│   │   ├── models/Schemas.js     # Mongoose schemas & mock store definitions
│   │   ├── routes/api.js         # API endpoint definitions
│   │   └── server.js             # Express app entry-point & auto-seeder
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── GlassCard.jsx     # Reusable glassmorphic layout container
│   │   │   └── Sidebar.jsx       # Dashboard sidebar navigation
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth context provider & API fetch hooks
│   │   ├── pages/
│   │   │   ├── Admin.jsx         # Scheme & Resource curator console
│   │   │   ├── AuthPages.jsx     # Login, Register, Forgot Password
│   │   │   ├── Compliance.jsx    # Regulation checks & deadline alerts
│   │   │   ├── Copilot.jsx       # Chatbot UX with streaming typing simulation
│   │   │   ├── Dashboard.jsx     # Command center & health metric cards
│   │   │   ├── Roadmap.jsx       # Step-by-step startup tasks timeline
│   │   │   ├── Resources.jsx     # Guides & legal templates library
│   │   │   └── Settings.jsx      # Demographics profile editor
│   │   ├── App.jsx               # Navigation route dispatcher
│   │   └── index.css             # Glassmorphic dark styling system
│   └── package.json
└── README.md
```
