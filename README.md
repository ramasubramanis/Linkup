# LINKUP — University Networking Platform

A full-stack MCA project starter for a university community:
- One shared dashboard for **Students, Professors and University Staff**
- Separate **Admin login / invitation-based admin sign-up** and a separate admin dashboard
- Role-aware registration fields and permissions
- Community feed with post creation, likes and comments
- Central admin controls for users, roles, account status and post moderation
- Premium glassmorphism UI with responsive layouts

## Technology
- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- Validation / security: Zod, Helmet, CORS, rate limiting

## Requirements
- Node.js 20+
- npm 10+
- MongoDB local instance or MongoDB Atlas connection string

## Run locally

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, and a long random `ADMIN_INVITE_CODE`.
2. Install dependencies from the project root:
   ```bash
   npm install
   ```
3. Start both apps:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173`.

The API runs at `http://localhost:4000/api`.

## First admin
The admin sign-up screen is separate from user registration. It requires the `ADMIN_INVITE_CODE` configured in `server/.env`. For a real deployment, create the first Super Admin through a private, one-time bootstrap process and disable public admin invitations after setup. Never publish the invite code.

## User account rules
- Student: registration number, degree, year, college, department, university email.
- Professor: official email, department, designation. No student registration number, degree, year or college fields.
- University Staff: official email, department, designation. No student registration number, degree, year or college fields.
- Student signs in with registration number + password.
- Professor and Staff sign in with official email + password.
- Admin uses the separate `/admin` portal and admin email + password.

For a real university rollout, connect registration numbers and staff/faculty identity to an authoritative university roster or require verified admin approval. A user-entered registration number alone does not prove enrollment.

## Important production checklist
- Use HTTPS and a strong unique JWT secret.
- Configure exact CORS origins and secure cookie-based sessions if deploying beyond a classroom demo.
- Add email verification and password reset through a trusted email provider.
- Use university roster integration / admin approval for identity verification.
- Restrict admin invitation creation; use MFA for administrators.
- Add audit-log retention, backups, monitoring and privacy/consent notices.
- Review applicable university policies and data-protection requirements before collecting student data.

## Project structure
```text
linkup-university-platform/
├── client/                 # React + Vite frontend
├── server/                 # Express API + MongoDB models
├── package.json            # Root scripts
└── README.md
```

This is a runnable project foundation, not an already-hosted service. No external account was accessed, no domain was purchased, and no third-party service was configured on your behalf.
