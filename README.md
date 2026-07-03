# Campus LMS — Online Class Management & Virtual Learning Environment

A full-stack class management system built with **Next.js 14**, **Prisma**, **NextAuth**, and **Tailwind CSS**.

## Features

- **Three roles**: Admin, Teacher, Student — each with a dedicated dashboard
- **Admin**: create/remove accounts, create classes, assign teachers
- **Teacher**: post announcements, upload/delete materials, share links, view roster
- **Student**: join classes by code, view announcements, download materials, open links
- Secure auth (NextAuth + bcrypt), role-based route protection

---

## Part A — Run it locally (no accounts needed)

Everything runs on your own machine: a local SQLite database file and a local folder for uploaded files. No signups, no passwords to configure, nothing external.

### 1. Install Node.js
Download from [nodejs.org](https://nodejs.org) (LTS version). This also installs `npm`.

### 2. Install dependencies
```bash
cd lms
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
On Windows, if `cp` doesn't work, use `copy .env.example .env` instead.

Open `.env` in VS Code and set `NEXTAUTH_SECRET` to a random string, generated with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
Paste the output as the value. Leave `DATABASE_URL` and `NEXTAUTH_URL` as they are — they're already correct for local use.

### 4. Set up the database
```bash
npx prisma migrate dev --name init
```
```bash
npm run seed
```
This creates `prisma/dev.db` (a local file — nothing to install or configure) and adds 3 demo accounts (password for all: `password123`):

| Role | Email |
|---|---|
| Admin | admin@campus.edu |
| Teacher | teacher@campus.edu |
| Student | student@campus.edu |

### 5. Run it
```bash
npm run dev
```
Open `http://localhost:3000` and log in.

Uploaded files are saved to a `storage/uploads` folder inside the project — you'll see it appear the first time someone uploads a file.

---

## Part B — Going live (when you're ready for students to access it online)

The local setup above is perfect for trying things out and even for a small, always-on classroom computer. If you eventually want a public web address students can reach from anywhere, you'll need two free cloud pieces instead of the local file + folder, because most hosting providers don't keep local files around between visits:

- **Supabase** (free) — replaces the local database and local uploads folder
- **Render** (free) — hosts the app itself, since your own computer likely isn't always on and reachable from the internet

This is a separate, optional step — take your time with Part A first. When you're ready to tackle deployment, come back and we'll go through it together, one piece at a time (create the Supabase project, get the storage bucket set up, connect it to Render). It's more involved than Part A, so it's worth doing as its own session rather than rushing it.

---

## How it fits together

```
src/
  app/
    login/, register/                → auth pages
    admin/                           → admin dashboard (users + classes)
    teacher/, teacher/classes/[id]   → teacher dashboard + class workspace
    student/, student/classes/[id]   → student dashboard + class workspace
    api/
      auth/[...nextauth]             → NextAuth handler
      register                       → self-signup (student/teacher)
      admin/users, admin/classes     → admin CRUD
      classes/[id]/announcements     → class stream
      classes/[id]/links             → shared links
      classes/[id]/documents         → materials list + upload
      documents/[id]/download        → file download
      enroll                         → student joins a class by code
  components/                        → shared UI (Navbar, ClassWorkspace, panels)
  lib/
    prisma.ts                        → Prisma client singleton
    auth.ts                          → NextAuth config
    session.ts                       → server-side session/role helpers
    access.ts                        → per-class permission checks
    storage.ts                       → file upload/download/delete (local disk)
prisma/
  schema.prisma                      → User, Class, Enrollment, Announcement, Document, Link
  seed.ts                            → demo data
```

## Possible next steps

- Password reset via email
- Assignments + grading
- Rich text editor for announcements
- Pagination for large classes
