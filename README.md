# SiteBridge — Full-Stack Construction Operations Platform

SiteBridge is a full-stack construction operations and workforce platform. It bridges project planning, site execution, skilled labor recruitment, and operational finance through a unified Next.js frontend, modular Express backend, and real MongoDB database integration.

---

## 1. Architecture & Directory Structure

The project maintains a clean separation of concerns:

```
sitebridge/
├── frontend/               # Complete Next.js frontend application
│   ├── app/                # App Router pages, styles, layouts
│   ├── components/         # Reusable UI components & 3 role dashboards
│   ├── lib/                # Client & server utilities, validation schemas
│   ├── public/             # Static assets, icons, SVGs
│   ├── tests/              # Full test suite (27 passing tests)
│   ├── middleware.ts       # Next.js route protection & RBAC
│   ├── next.config.ts      # Next.js configuration
│   ├── tsconfig.json       # TypeScript configuration
│   ├── package.json        # Frontend dependencies
│   └── .env.example        # Frontend environment template
│
├── backend/                # Modular Express & Mongoose backend
│   ├── config/             # Database connection & retry logic (Mongoose + Native)
│   ├── controllers/        # Request controllers (contact, auth, projects, etc.)
│   ├── middleware/         # Auth, RBAC, Rate Limiting, Error Handling
│   ├── models/             # Mongoose schemas (User, Project, SiteLog, Job, etc.)
│   ├── routes/             # Modular API routes
│   ├── server/             # API handlers (api.mjs, auth.mjs, db.mjs)
│   ├── utils/              # Encryption and response helpers
│   ├── server.js           # Standalone Express backend server
│   ├── package.json        # Backend dependencies
│   └── .env.example        # Backend environment template
│
├── server.mjs              # Unified server (Express API + Next.js frontend on port 3000)
├── package.json            # Monorepo / root task orchestrator
├── LICENSE                 # MIT License (Copyright 2026 Mohammad Idananjum)
└── README.md               # Project documentation
```

---

## 2. MongoDB Database Integration

The entire platform is backed by real MongoDB collections managed through Mongoose:

- **Users (`User`)**: Accounts for Admins, Contractors (Company & Local), and Trade Labor.
- **Projects (`Project`)**: Construction sites, milestones, assigned labor, and budgets.
- **Daily Records (`SiteLog`)**: Progress summaries, workers present, materials, and conditions.
- **Job Marketplace (`Job` & `Application`)**: Skilled trade recruitment, applications, and status tracking.
- **Attendance & Operations (`Attendance`, `Material`, `Expense`, `Invoice`, `Payment`)**: Daily wage calculation, material deliveries, and financial tracking.
- **Verification (`VerificationDocument`)**: Encrypted CNIC records for identity verification.
- **Inquiries (`ContactMessage`)**: Persisted customer inquiries from the public website.
- **Auditing (`AuditLog`)**: Immutable audit trail of operational changes.

---

## 3. Role-Based Access Control (RBAC)

The application provides three tailored, secured dashboards:

1. **Contractor Dashboard**: Manage projects, post job openings, track daily site logs, review applicants, record material receipts, track expenses, and export PDF reports to share via WhatsApp.
2. **Labor Dashboard**: Search trade openings across locations, submit job applications, review personal attendance history, and track cumulative earnings.
3. **Admin Dashboard**: Review pending CNIC verification documents, manage platform users, monitor active projects, and inspect system audit logs.

---

## 4. Security & Production Controls

- **Authentication**: Salted password hashing with bcrypt, HTTP-only secure session cookies, and rate-limited authentication endpoints.
- **Data Protection**: AES-256-GCM encryption for sensitive identification documents (CNIC numbers and documents).
- **Injection Prevention**: Input validation with Zod and parameterized database queries.
- **CSRF & Origin Verification**: Same-origin enforcement on state-modifying requests.
- **Security Headers**: X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and strict permissions policies.

---

## 5. Local Setup & Execution

AI provider routing and QR attendance are described in [docs/ai-and-attendance.md](docs/ai-and-attendance.md). Configure provider keys only in the backend/server environment; do not use `NEXT_PUBLIC_` variables for secrets.

### Prerequisites
- Node.js (v20+ recommended)
- MongoDB Atlas cluster or local MongoDB instance

### Installation
```bash
# Clone repository
git clone https://github.com/your-repo/sitebridge.git
cd sitebridge

# Install dependencies
npm install
```

### Environment Configuration
Copy `.env.example` to `.env` and fill in your connection details:
```bash
cp .env.example .env
```

Key variables:
- `MONGODB_URI`: Your MongoDB connection string.
- `MONGODB_DB`: Target database name (default: `cons-app-1`).
- `PORT`: Server port (default: `3000`).
- `DOCUMENT_ENCRYPTION_KEY`: 32-byte base64 encryption key.

### Running the Application
```bash
# Start development server
npm run dev

# Run automated tests
npm test

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 6. License

This project is licensed under the MIT License — see the [LICENSE](file:///LICENSE) file for details.  
Copyright (c) 2026 Mohammad Ezaan anjum.
