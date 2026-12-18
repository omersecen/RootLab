# RootLab

RootLab is an English-language technology learning and interview preparation platform built for my Web Programming final project. It combines short lessons, multiple-choice quizzes, written exercises, and technical interview practice in one place.

The project uses a React frontend, an Express REST API, and a PostgreSQL database. Students can learn at their own pace and keep track of their results. Administrators can manage the learning content.

[GitHub repository](https://github.com/omersecen/RootLab)

## Features

- Student registration, login, logout, and personal progress.
- Short lessons with definitions, examples, and key terms.
- Knowledge tests with server-side scoring and saved results.
- Explain Mode with written answers, sample answers, and self-review checklists.
- Interview practice with field and topic selection, sample answers, and candidate-report references.
- A dashboard with completed lessons, recent scores, progress charts, and topics to revisit.
- Bookmarks and an admin panel for creating, editing, and deleting learning content.
- Responsive layouts using CSS Grid, Flexbox, and media queries.

## Learning content

| Field | Topics |
| --- | --- |
| Software Engineering | Encapsulation, Version Control, Unit Testing, Single Responsibility |
| Artificial Intelligence | Supervised Learning, Train and Test Sets, Overfitting, Classification Metrics |
| Web Development | REST APIs, HTTP Status Codes, Semantic HTML, CSS Flexbox |
| Computer Science | Stacks and Queues, Big O Notation, Recursion, Binary Search |

The initial catalogue contains **16 lessons, 48 quiz questions, 16 Explain Mode exercises, and 32 interview questions**. Each topic starts with three quiz questions and two interview questions.

## Technologies

| Part | Technology |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Prisma ORM |
| Authentication | bcrypt, HTTP-only session cookies |
| Charts | Recharts |
| Development | Vite, Git, GitHub |

## Project structure

```text
src/                   React pages, components and styles
  api.ts               HTTP request function and TypeScript types
  practice.tsx         Lessons, quizzes and interview practice
  account.tsx          Login, registration and bookmarks
  dashboard.tsx        Progress and score charts
  admin.tsx            Content management
  ui.tsx               Shared components and authentication state
server/                Express REST API
  auth.js              Registration, login, sessions and authorization
  learning.js          Lessons, quiz scoring and progress
  admin.js             Content management endpoints
  db.js                Prisma database client
prisma/                Database schema, migrations and starter content
```

The browser sends HTTP requests to Express through `src/api.ts`. Express validates the request, uses Prisma to read or write PostgreSQL data, and returns a JSON response to React.

## Database design

The application uses one PostgreSQL schema (`public`) with 11 application tables. Prisma also maintains its own migration history table.

| Table | Purpose |
| --- | --- |
| User | Stores accounts, password hashes, and roles |
| Session | Stores token hashes and session expiry dates |
| Field | Stores learning categories |
| Topic | Stores lesson content and exercises |
| QuizQuestion | Stores questions, options, and correct answer indexes |
| QuizAttempt | Stores quiz scores and dates |
| ExplainResponse | Stores written explanations |
| InterviewQuestion | Stores interview prompts, sample answers, and sources |
| InterviewResponse | Stores written interview answers |
| Bookmark | Links users to saved lessons |
| LessonCompletion | Tracks completed lessons for each user |

A field has many topics, and a topic has many quiz and interview questions. User-related records reference the user through foreign keys. Bookmarks and lesson completions use a combined user ID and topic ID so the same record cannot be added twice.

See [prisma/schema.prisma](prisma/schema.prisma) for the full data model.

## How the main features work

**Authentication:** Registration hashes passwords with bcrypt before storage. Login uses `bcrypt.compare()` to check the password. The browser receives a random session token in an HTTP-only cookie, while PostgreSQL stores its SHA-256 hash. Sessions expire after seven days. The server checks authentication and the `ADMIN` role before allowing admin actions.

**Quizzes:** Questions and options are loaded from the database and rendered using React's `map()`. A selected answer is stored by question ID in React state. When the student submits, Express compares the selected options with the correct indexes in the database and saves the score.

**Dashboard:** The API retrieves the signed-in user's completed lessons, quiz attempts, bookmarks, and written answers. Recharts displays quiz scores as percentages. A topic is suggested for review if the latest score is below two thirds.

**Written practice:** Explain Mode and Interview Practice save the user's answer and then display a prepared sample answer and checklist for self-review.

## Running locally

Requirements: Node.js 22.12 or later and PostgreSQL. Docker can be used to run PostgreSQL locally.

```bash
git clone https://github.com/omersecen/RootLab.git
cd RootLab
cp .env.example .env
```

Set `ADMIN_EMAIL` and an `ADMIN_PASSWORD` of at least 8 characters in `.env` before running the seed command if you want an admin account.

```bash
docker compose up -d --wait
npm ci
npx prisma generate
npm run db:migrate
npm run db:seed
npm run dev
```

If PostgreSQL is already running locally, skip the Docker command and update `DATABASE_URL` in `.env` to match your database.

- Frontend: http://127.0.0.1:5173
- Express API: http://127.0.0.1:4100

For a production build, run `npm run build` and then `npm start`. Express serves the built frontend on port 4100. The session cookie uses the Secure flag when `NODE_ENV=production`.

## REST API examples

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a student account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/fields` | List learning fields |
| GET | `/api/topics/:id` | Get a lesson and its quiz questions |
| POST | `/api/quiz-attempts` | Submit answers and save the score |
| GET | `/api/interview-questions?field=web-development` | Filter interview questions |
| POST | `/api/explanations` | Save a written explanation |
| GET | `/api/me/progress` | Get personal dashboard data |
| PUT | `/api/me/bookmarks/:id` | Save a lesson bookmark |
| DELETE | `/api/me/bookmarks/:id` | Remove a saved bookmark |
| POST | `/api/admin/topics` | Create a lesson (admin only) |

An example GET request can be sent from a terminal or Postman while the local server is running:

```bash
curl http://127.0.0.1:5173/api/fields
curl http://127.0.0.1:5173/api/topics/rest-apis
```

## Project demonstration

1. Register a student account and open **Web Development > REST APIs**.
2. Mark the lesson as read, save a bookmark, and complete the quiz.
3. Write an explanation in English, save it, and review the sample answer.
4. Select an interview field, topic, and question. Save an answer and review the key points.
5. Open the dashboard to see the quiz score, completed lesson, and written practice history.
6. Sign in with the admin account and demonstrate how lessons, quiz questions, and interview questions are managed.

## Author

Ömer Seçen · Web Programming Final Project
