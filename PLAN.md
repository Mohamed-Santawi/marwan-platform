# Project Plan — Marwan Educational Platform

## Overview
A full-stack educational web platform for a math tutor with student management, video lessons, books/files, exams, and an AI assistant.

**Language:** English (entire UI)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.ts + Tailwind CSS |
| Routing | React Router v7 |
| Database + Auth | Firebase (Firestore + Auth) |
| Video Storage | Cloudinary |
| Books/Files Storage | Firebase Storage |
| AI | OpenAI API |
| Deployment | Vercel |

---

## User Roles

### Admin (Marwan)
- Upload and manage videos, books, files
- View registered students and their stats
- Create and manage exams
- Grade student answers manually
- Add scores and explanations for wrong answers

### Student
- Login and view personal dashboard
- Watch protected video lessons
- Download videos and books
- Take exams and submit answers
- View results and wrong-answer explanations
- Use AI chat assistant for math help

---

## Project Structure

```
src/
├── pages/
│   ├── Login.tsx                  # Login page (shared for admin + student)
│   ├── admin/
│   │   └── AdminDashboard.tsx     # Admin control panel
│   ├── student/
│   │   ├── StudentDashboard.tsx   # Student home
│   │   ├── Videos.tsx             # Video lessons page
│   │   ├── Books.tsx              # Books and files page
│   │   ├── Exams.tsx              # Exam list and taking
│   │   ├── Results.tsx            # Student results
│   │   └── Profile.tsx            # Student profile
│   └── AIAssistant.tsx            # AI chat page
│
├── components/
│   ├── VideoPlayer.tsx            # Protected video player (Cloudinary)
│   ├── BookCard.tsx               # Book/file card with download
│   ├── ExamForm.tsx               # Exam questions form
│   └── AIChat.tsx                 # OpenAI chat interface
│
├── layouts/
│   ├── AdminLayout.tsx            # Admin shell with sidebar
│   └── StudentLayout.tsx          # Student shell with nav
│
├── lib/
│   ├── firebase.ts                # Firebase init (Auth + Firestore + Storage)
│   ├── cloudinary.ts              # Cloudinary config/helpers
│   └── openai.ts                  # OpenAI API client
│
├── hooks/
│   ├── useAuth.ts                 # Auth state hook
│   └── useRole.ts                 # Role detection (admin/student)
│
└── guards/
    ├── AdminGuard.tsx             # Redirect non-admins
    └── StudentGuard.tsx           # Redirect non-students
```

---

## Firestore Data Model

### `users/{uid}`
```json
{
  "name": "string",
  "email": "string",
  "role": "admin | student",
  "createdAt": "timestamp"
}
```

### `videos/{videoId}`
```json
{
  "title": "string",
  "description": "string",
  "cloudinaryUrl": "string",
  "cloudinaryPublicId": "string",
  "thumbnailUrl": "string",
  "views": "number",
  "createdAt": "timestamp"
}
```

### `books/{bookId}`
```json
{
  "title": "string",
  "description": "string",
  "fileUrl": "string",         // Firebase Storage URL
  "fileType": "pdf | docx | ...",
  "createdAt": "timestamp"
}
```

### `exams/{examId}`
```json
{
  "title": "string",
  "questions": [
    {
      "id": "string",
      "text": "string",
      "type": "text | multiple_choice",
      "options": ["string"],   // for multiple choice
      "correctAnswer": "string"
    }
  ],
  "createdAt": "timestamp"
}
```

### `submissions/{submissionId}`
```json
{
  "examId": "string",
  "examTitle": "string",
  "studentId": "string",
  "studentName": "string",
  "answers": { "questionId": "answer" },
  "score": "number | null",
  "graded": "boolean",
  "feedback": { "questionId": "explanation" },
  "questionScores": { "questionId": "number" },
  "submittedAt": "timestamp"
}
```
> `questionScores` stores the per-question degree awarded by the admin. `score` is always the sum of all `questionScores` values — never set manually.

### `watchHistory/{uid}/videos/{videoId}`
```json
{
  "watchedAt": "timestamp",
  "progress": "number"  // seconds watched
}
```

---

## Development Phases

### Phase 1 — Foundation & Authentication
**Goal:** Working auth with role-based routing

- [DONE] Configure Firebase (Auth + Firestore + Storage)
- [DONE] Environment variables setup (`.env`)
- [DONE] Login page (email/password via Firebase Auth)
- [DONE] On first login, assign role from Firestore
- [DONE] `AdminGuard` and `StudentGuard` route protection
- [DONE] Basic layouts for admin and student shells

**Key files:** `lib/firebase.ts`, `pages/Login.tsx`, `guards/`, `hooks/useAuth.ts`

---

### Phase 2 — Admin Dashboard
**Goal:** Admin can manage all content and view student data

- [DONE] Admin dashboard home with stats (total students, videos, books, exams)
- [DONE] Upload video (to Cloudinary), save metadata to Firestore
- [DONE] Delete/edit video entries
- [DONE] Upload book/file (to Firebase Storage), save metadata to Firestore
- [DONE] Delete/edit book entries
- [DONE] View list of registered students
- [DONE] View per-student watch history and exam results

**Key files:** `pages/admin/AdminDashboard.tsx`, `lib/cloudinary.ts`

---

### Phase 3 — Educational Content (Student Side)
**Goal:** Students can browse and consume content

- [DONE] Videos page with list of all videos + thumbnail + title
- [DONE] Protected video player (Cloudinary signed URLs or token-based)
- [DONE] Track watch history per student in Firestore
- [DONE] Allow video download (optional, Cloudinary download URL)
- [DONE] Books page with list of all books
- [DONE] Book card with download button (Firebase Storage URL)

**Key files:** `pages/student/Videos.tsx`, `pages/student/Books.tsx`, `components/VideoPlayer.tsx`, `components/BookCard.tsx`

---

### Phase 4 — Exam System
**Goal:** Full exam lifecycle from creation to graded results

- [DONE] Admin: Create exam with multiple questions (text or multiple choice)
- [DONE] Admin: View all submitted answers per exam (GradeExams.tsx)
- [DONE] Admin: Manually grade open-ended answers with feedback per question
- [DONE] Student: View available exams
- [DONE] Student: Take exam and submit answers
- [DONE] Student: View results page (score + per-question feedback)

**Key files:** `pages/student/Exams.tsx`, `pages/student/Results.tsx`, `pages/admin/GradeExams.tsx`

---

### Phase 4B — Student Tracking & Granular Per-Question Grading
**Goal:** Admin can view all students, open any student's profile, grade each question answer with a specific degree. Students see their results as a list of clickable exams that open a dedicated page showing per-question scores.

#### Data / Types Changes
- [DONE] **`src/types/index.ts`**: Add `questionScores?: Record<string, number>` to the `Submission` interface
- [DONE] **`src/types/index.ts`**: Add `AppUser` interface `{ id, name, email, role, createdAt }`

#### Admin Side
- [DONE] **[NEW] `src/pages/admin/StudentsList.tsx`**
  - Fetch all `users` docs where `role == "student"`
  - Sort alphabetically by `name` (client-side after fetch)
  - Display table: Name, Email, Join Date
  - Row click → navigate to `/admin/students/:studentId`

- [DONE] **[NEW] `src/pages/admin/StudentDetails.tsx`**
  - Fetch user doc + all submissions where `studentId == :studentId`
  - List all exams the student has taken (submission cards)
  - Click a submission → expand inline to show every question + the student's answer
  - For each question: number input for degree + textarea for feedback (pre-filled if already graded)
  - "Save Grades" button: writes `questionScores`, `feedback`, `score` (sum of all `questionScores`), `graded: true` to the submission doc
  - **Note**: `GradeExams.tsx` (the existing bulk grading page) remains unchanged — it grades by submission queue. `StudentDetails.tsx` grades by navigating per-student. Both write to the same submission document.

- [DONE] **[MODIFY] `src/layouts/AdminLayout.tsx`**
  - Add `<Link to="/admin/students">` with `<FaUserGraduate />` icon

#### Student Side
- [DONE] **[MODIFY] `src/pages/student/Results.tsx`**
  - Remove the master-detail right panel
  - Render submissions as clickable `<Link>` cards → navigate to `/student/results/:submissionId`
  - Show exam title + total score badge on each card

- [DONE] **[NEW] `src/pages/student/ResultDetails.tsx`**
  - Receives `submissionId` from URL params
  - Fetches the submission doc + the exam doc (needed for question text — not stored in submission)
  - For each question: render question text, student's answer, admin feedback, and `questionScores[q.id]` degree badge
  - If not yet graded, show a "Pending grading" state

#### Routing
- [DONE] **[MODIFY] `src/App.tsx`**
  - Admin: `{ path: "students", element: <StudentsList /> }`
  - Admin: `{ path: "students/:studentId", element: <StudentDetails /> }`
  - Student: `{ path: "results/:submissionId", element: <ResultDetails /> }`

#### Verification
1. `npm run build` — TypeScript must pass with zero errors
2. Open `/admin/students` — list is alphabetically sorted
3. Click a student → open exam → enter per-question degrees → Save → check Firestore: `questionScores` map, `score` = sum, `graded: true`
4. Log in as that student → Results page shows exam card → click it → separate page shows each question with the degree the admin assigned

---

### Phase 5 — AI Assistant
**Goal:** Students can chat with an AI math tutor

- [DONE] OpenAI API integration (GPT-4o or GPT-4o-mini)
- [DONE] Chat UI with message history
- [DONE] System prompt: "You are a math tutor. Explain step by step."
- [DONE] Support for math notation (use KaTeX or MathJax for rendering)
- [DONE] Chat history stored in Firestore (optional, per student)

**Key files:** `pages/AIAssistant.tsx`, `components/AIChat.tsx`, `lib/openai.ts`

> **Security note:** OpenAI API calls must go through a backend function (Vercel serverless) — never expose the API key in client-side code.

---

### Phase 6 — Landing Page & Public Profiles
**Goal:** Stunning public-facing landing page and content discovery

- [ ] Create Home page with Hero section and smooth scroll animations
- [ ] Move login route to `/login`
- [ ] Create public Navbar and Footer
- [ ] Add standalone public pages (About, Contact, Achievements, Top Students)
- [ ] Add Testimonials system (Student submit -> Admin approve -> Home page viewing)
- [ ] Add Gallery system (Admin upload -> Home page viewing)
- [ ] Fix Guards to redirect unauthenticated to `/login`

---

### Phase 7 — Testing & Deployment
**Goal:** Stable production deployment

- [ ] Full responsive testing (mobile + desktop)
- [ ] Auth edge cases (expired session, wrong role)
- [ ] Firestore security rules (students can only read their own data + public reads)
- [ ] Firebase Storage security rules
- [ ] Environment variables configured in Vercel
- [ ] Deploy to Vercel
- [ ] Test all flows end-to-end on production URL

---

## Environment Variables

```env
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=

# OpenAI (server-side only — Vercel function)
OPENAI_API_KEY=
```

---

## Security Rules (Firestore)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can only read their own profile
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
      allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Only admin can write videos/books/exams
    match /videos/{id} {
      allow read: if request.auth != null;
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /books/{id} {
      allow read: if request.auth != null;
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /exams/{id} {
      allow read: if request.auth != null;
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Submissions: student creates, admin updates (grades), both read securely
    match /submissions/{id} {
      allow create: if request.auth.uid == request.resource.data.studentId;
      allow read: if request.auth.uid == resource.data.studentId
                  || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow update: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Secure isolated answer keys inside exams specifically for Admin creation/reading
    match /exams/{id}/answerKey/{doc} {
      allow read, write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // AI Math Tutor Chats: student completely bounded to their own conversation map natively
    match /chats/{uid} {
      allow read, write: if request.auth.uid == uid;
      
      match /messages/{messageId} {
        allow read, write: if request.auth.uid == uid;
      }
    }

    // Public collections for Home Page
    match /testimonials/{id} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /gallery/{id} {
      allow read: if true; 
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}


```

---

## Notes for AI Assistants

- This is a React Router v7 project (file-based routing under `app/` may exist — check `react-router.config.ts`)
- Tailwind CSS is already configured
- Always use TypeScript (`.tsx` / `.ts`)
- Do not expose API keys on the client side — use Vercel serverless functions for OpenAI calls
- Follow the phase order when implementing; each phase depends on the previous
- Keep components small and single-responsibility
- Use Firebase `onAuthStateChanged` for reactive auth, not one-time `getUser()` calls
