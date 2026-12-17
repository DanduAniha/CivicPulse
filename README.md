# CivicPulse

**A community-driven civic issue reporting, prioritization, and resolution platform.**

![MERN Stack](https://img.shields.io/badge/Stack-MERN-0f766e)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=nodedotjs)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb)
![Tests](https://img.shields.io/badge/Tests-45%2F45_Passed-success)
![Deployment](https://img.shields.io/badge/Deployment-Live-success)
![Code0](https://img.shields.io/badge/AI_Development-Code0-blue)

> Developed for the Frigga Cloud Software Developer Intern technical assessment using the Code0 VS Code extension.

## Live Deployment

| Resource | Link |
| --- | --- |
| Live Application | [Open CivicPulse](https://civic-pulse-kohl.vercel.app/) |
| Backend API | [Render API](https://civicpulse-backend-t6yy.onrender.com) |
| API Health Check | [Check Server Health](https://civicpulse-backend-t6yy.onrender.com/api/health) |
| GitHub Repository | [Source Code](https://github.com/DanduAniha/CivicPulse) |

> The backend uses Render's free tier. The first request after a period of inactivity may take longer than usual.

![CivicPulse home page](docs/screenshots/01-home.webp)

CivicPulse connects citizens, department officers, and administrators in a single web application. Citizens can report infrastructure and public-service issues, support existing complaints instead of creating duplicates, and track their progress until resolution.

Department officers manage their assigned complaint queues, while administrators coordinate complaint routing and monitor civic-service performance.

---

## AI Development Experience — Code0

CivicPulse was developed for the Frigga Cloud Software Developer Intern assessment using the required [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0).

Code0 was used as a development assistant, not as a substitute for understanding the implementation.

I reviewed generated files, executed terminal commands, tested application workflows, investigated errors, made corrections, and verified results before committing changes.

The following five activities describe Code0's contribution during development.

### Activity 1 — Repository Understanding and Architecture Planning

| Aspect | Description |
| --- | --- |
| Problem | Organize a MERN application into manageable development tasks. |
| Code0 Assistance | Inspected the initial repository and prepared a phased plan covering authentication, database models, complaint reporting, duplicate detection, voting, routing, analytics, testing, and security. |
| Independent Verification | Reviewed the repository structure, Git status, proposed architecture, and task dependencies before approving implementation. |
| Outcome | A structured development plan with clear deliverables on the `code0/civicpulse-architecture-plan` branch. |

### Activity 2 — React/Vite Application Scaffold

| Aspect | Description |
| --- | --- |
| Problem | Establish a functional frontend alongside the Express backend. |
| Code0 Assistance | Generated the React/Vite scaffold, package scripts, entry files, initial components, styles, and development API proxy. |
| Independent Verification | Inspected the generated files and checked the frontend build. Identified that the server still contained a placeholder test script despite the successful frontend build. |
| Outcome | A working `client/` and `server/` structure. The backend test-script issue was addressed during the subsequent model-testing activity. |

### Activity 3 — MongoDB Schemas and Model Testing

| Aspect | Description |
| --- | --- |
| Problem | Design reliable models for users, complaints, geographic locations, status history, and community votes. |
| Code0 Assistance | Assisted with Mongoose schemas, validation rules, geospatial indexing, compound unique vote indexing, and initial automated tests. |
| Independent Verification | Reviewed the models, checked schema constraints and index definitions, configured the Node.js test runner, and executed the tests. |
| Outcome | 19 of 19 model tests passed at this milestone. The implementation was committed in `461b4d6`. |

### Activity 4 — Authentication and Role-Based Frontend Integration

| Aspect | Description |
| --- | --- |
| Problem | Connect React to authenticated Express APIs and provide appropriate access for citizens, officers, and administrators. |
| Code0 Assistance | Assisted in developing the Axios API service, JWT handling, authentication context, protected routes, login/register pages, navigation, and dashboard foundations. |
| Independent Verification | Tested citizen registration, administrator login, officer creation, officer login, protected navigation, backend tests, and frontend builds. |
| Outcome | Functional role-based application access with relevant commits including `c767489`, `2549f01`, `16bf059`, and `4071b2a`. |

### Activity 5 — Complaint Workflow, Duplicate Detection, and Debugging

| Aspect | Description |
| --- | --- |
| Problem | Enable complaint reporting while reducing repeated submissions and supporting address-only reports. |
| Code0 Assistance | Assisted with complaint-reporting interfaces, tracking, upload handling, duplicate-matching utilities, automated tests, and investigation of application issues. |
| Independent Verification | Tested photo uploads, address-based reporting, duplicate suggestions, API behavior, and complaint tracking. Reviewed and corrected issues involving GeoJSON handling and route/navigation behavior. |
| Outcome | A working complaint-reporting and duplicate-suggestion workflow. Automated tests increased from 39 at an intermediate milestone to 45 passing tests after subsequent refinements. |

### Code0-Assisted Development Workflow

```mermaid
flowchart LR
    A[Code0 Repository Analysis] --> B[Architecture Planning]
    B --> C[Human Review and Approval]
    C --> D[Implementation]
    D --> E[Testing and Verification]
    E --> F{Checks Passed?}
    F -->|No| G[Debug and Refine]
    G --> E
    F -->|Yes| H[Commit and Push]
```

The initial architecture plan and early implementation tasks were completed with Code0 assistance.

When its daily API limit was reached, later features and UI refinements were completed manually with additional AI-assisted guidance. These changes were reviewed, tested, and integrated into the project.

This process distinguished AI-assisted development from independent verification and implementation understanding.

### Development Evidence

| Git Commit | Development Milestone |
| --- | --- |
| `461b4d6` | Mongoose models and 19 passing unit tests |
| `c767489` | Axios API service with JWT handling |
| `2549f01` | Protected routes, navigation, landing page, and routing |
| `16bf059` | Phase A test and build verification |
| `4071b2a` | Role-specific dashboard pages |
| `2f29086` | Production deployment configuration and Cloudinary storage |

The complete implementation history is available in the Git repository.

---

## Problem Statement

Civic complaints are frequently reported through disconnected channels, making it difficult to:

- Identify duplicate reports.
- Prioritize important infrastructure issues.
- Assign complaints to appropriate departments.
- Monitor complaint progress.
- Verify completed resolutions.
- Collect meaningful citizen feedback.

CivicPulse addresses these challenges through structured reporting, location-aware duplicate detection, community support, transparent prioritization, department-based workflows, and resolution evidence.

---

## Application Preview

The following screenshots show the application using local development and demonstration data.

### Public Authentication

| Sign In | Citizen Registration |
| --- | --- |
| ![Sign In](docs/screenshots/02-login.webp) | ![Registration](docs/screenshots/03-register.webp) |

### Citizen Dashboard and Reporting

| Citizen Dashboard | Report an Issue |
| --- | --- |
| ![Citizen Dashboard](docs/screenshots/04-citizen-dashboard.webp) | ![Report Issue](docs/screenshots/05-report-issue.webp) |

### Duplicate Detection and Community Support

| Duplicate Suggestions | Community Support |
| --- | --- |
| ![Duplicate Detection](docs/screenshots/06-duplicate-detection.webp) | ![Community Support](docs/screenshots/07-community-support.webp) |

### Complaint Tracking

![Complaint Tracking](docs/screenshots/08-track-status.webp)

Citizens can search complaints by reference ID and follow their progress through the status timeline.

### Administrator Analytics

![Admin Analytics](docs/screenshots/09-admin-analytics.webp)

Administrators can monitor complaint distribution, department performance, resolution rates, priority, and citizen satisfaction.

---

## Core Features

### Citizen

- Account registration and secure login.
- Password validation with confirmation and visibility controls.
- Civic issue reporting with title, category, description, photos, and location.
- GPS-based or manual address submission.
- Location-aware duplicate complaint suggestions.
- Community complaint browsing and support voting.
- Complaint reference ID generation and tracking.
- Complaint status history.
- Before-and-after resolution evidence.
- Resolution confirmation or reopening.
- One-time star rating and optional feedback after closure.
- Profile management and password change.

### Department Officer

- Login using an administrator-created account.
- Department-specific complaint dashboard.
- Assigned complaint management.
- Pending and resolved complaint views.
- Complaint status updates with notes.
- Resolution proof photo uploads.
- Read-only access to citizen feedback for closed complaints within the assigned department.

### Administrator

- Create and manage department officer accounts.
- Activate or deactivate officer accounts.
- Monitor reported complaints.
- Assign complaints to relevant departments.
- Review suggested department routing.
- Monitor high-priority pending complaints.
- View complaint status and department distribution.
- Monitor resolution rates and citizen satisfaction.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, Vite, React Router, Axios |
| User Interface | CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt.js |
| Validation | express-validator |
| Security Middleware | Helmet, CORS, express-rate-limit |
| File Uploads | Multer, image signature validation |
| Image Storage | Cloudinary in production, local storage in development |
| Testing | Node.js built-in test runner |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Development Tools | Git, GitHub, VS Code, Code0 |

---

## System Architecture

```mermaid
flowchart LR
    U[Citizen / Officer / Admin] --> R[React Frontend - Vercel]
    R -->|REST API + JWT| E[Express Backend - Render]
    E --> M[Authentication and Validation]
    M --> S[Business Logic and Controllers]
    S --> D[(MongoDB Atlas)]
    S --> F[Cloudinary Image Storage]
```

### Architectural Responsibilities

- React provides role-specific dashboards and reusable UI components.
- Axios communicates with the Express REST API.
- Express middleware handles authentication, authorization, validation, and errors.
- Controllers implement complaint management, duplicate detection, assignment, and resolution workflows.
- MongoDB stores users, complaints, votes, feedback, and status history.
- Cloudinary stores newly uploaded complaint and resolution photos in production.
- Local file storage remains available for development.

---

## Complaint Lifecycle

```mermaid
flowchart TD
    A[Citizen Reports an Issue] --> B{Potential Duplicate?}
    B -->|Support Existing Issue| C[Community Support Updated]
    B -->|Submit Separate Issue| D[Complaint Opened]
    C --> E[Priority Score Updated]
    D --> F[Admin Assigns Department]
    F --> G[Officer Starts Review]
    G --> H[Officer Resolves with Proof Photo]
    H --> I{Citizen Confirms?}
    I -->|Yes| J[Complaint Closed]
    I -->|No| G
    J --> K[Rating and Feedback]
```

| Status | Description |
| --- | --- |
| `open` | Complaint submitted and awaiting action. |
| `in_review` | Assigned department is reviewing or addressing the issue. |
| `resolved` | Officer has marked the issue as resolved with proof. |
| `closed` | Citizen has confirmed the resolution. |

A reopened complaint returns to `in_review`, retaining its earlier status history and resolution evidence.

---

## Key Algorithms and Engineering Decisions

### 1. Location-Aware Duplicate Detection

CivicPulse uses an interpretable matching approach instead of relying on paid AI services.

The duplicate-detection workflow combines:

1. Category filtering.
2. Geographic proximity using the Haversine formula.
3. Text normalization and tokenization.
4. Jaccard similarity between complaint descriptions.
5. Address and locality comparison when GPS coordinates are unavailable.
6. Ranking of relevant active complaint matches.

The default geographic proximity threshold is 200 metres, and the default text similarity threshold is 0.5.

Duplicate detection provides suggestions rather than automatically merging complaints. Citizens can decide whether to support an existing issue or submit a separate complaint.

### 2. Priority Scoring

CivicPulse combines category severity, community support, and complaint age into a deterministic priority score.

```text
Priority Score =
    Category Severity
    + Capped Support Contribution
    + Capped Age Contribution
```

The score is bounded between 0 and 100.

The server calculates priority scores rather than trusting values supplied by the frontend.

### 3. Department Routing

| Complaint Category | Suggested Department |
| --- | --- |
| Roads / Potholes | Roads |
| Garbage | Sanitation |
| Water Leakage | Water |
| Streetlights | Streetlights |
| Drainage | Drainage |
| Other | Administrator Review |

The administrator controls final assignment. Officers are restricted to their assigned department's complaint workflow.

### 4. Data Integrity and Access Control

- Public registration creates citizen accounts only.
- Passwords are hashed using bcrypt.
- Protected endpoints verify JWT authentication.
- Role-based authorization is enforced by the backend.
- Compound unique indexes prevent duplicate support votes.
- Complaint status transitions are validated.
- Officer access is restricted by department.
- Only the reporting citizen can confirm or reopen a complaint.
- Only the reporting citizen can submit feedback for their closed complaint, once.
- Uploads enforce supported image formats, file size, count, and signature validation.
- Sensitive configuration values are excluded from Git.

---

## Project Structure

```text
CivicPulse/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── complaints/
│   │   │   └── dashboard/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeds/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 24 recommended.
- npm.
- Git.
- MongoDB Atlas or an accessible MongoDB deployment.
- A modern web browser.
- Cloudinary account, optional for local development.

### 1. Clone the Repository

```bash
git clone https://github.com/DanduAniha/CivicPulse.git
cd CivicPulse
```

The completed implementation is available on the `main` branch.

### 2. Install Backend Dependencies

```bash
cd server
npm ci
cp .env.example .env
```

Configure the `server/.env` file using the following environment variables.

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/civicpulse

JWT_SECRET=replace-with-a-strong-random-secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-strong-password

GEOCODE_USER_AGENT=CivicPulse/1.0

UPLOAD_STORAGE=local

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Replace the example MongoDB URI with your MongoDB Atlas connection string if you are using Atlas.

Generate a JWT secret using:

```bash
openssl rand -hex 32
```

For local image storage, keep:

```env
UPLOAD_STORAGE=local
```

For Cloudinary image storage, configure:

```env
UPLOAD_STORAGE=cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Never commit actual environment files, passwords, API secrets, or JWT secrets.

### 3. Create the Initial Administrator

After configuring the database connection and administrator credentials:

```bash
npm run seed
```

The administrator can create department officer accounts using the admin dashboard.

Citizens can register independently using the application registration page.

### 4. Start the Backend

```bash
npm run dev
```

Backend development URL:

```text
http://localhost:3000
```

### 5. Install and Start the Frontend

Open a second terminal from the project root.

```bash
cd client
npm ci
npm run dev
```

Frontend development URL:

```text
http://localhost:5173
```

The Vite development proxy forwards API and local image requests to the backend.

For a separately hosted frontend, configure `client/.env`:

```env
VITE_API_URL=https://your-backend-domain/api
```

The API URL must include the `/api` path.

> Environment file copy commands are intended for fresh installations. Do not overwrite an existing configured environment file.

---

## Selected REST API Endpoints

Protected endpoints require a valid JWT in the Authorization header.

```text
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register citizen |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current user |
| PATCH | `/api/auth/change-password` | Change password |

### Complaints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/complaints` | Create complaint |
| GET | `/api/complaints` | Community complaints |
| GET | `/api/complaints/mine` | Citizen's complaints |
| GET | `/api/complaints/:id` | Complaint details |
| POST | `/api/complaints/duplicates/check` | Detect potential duplicates |
| GET | `/api/complaints/admin` | Administrator complaint review |

### Administration

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/admin/officers` | Create officer |
| GET | `/api/admin/officers` | List officers |
| PATCH | `/api/admin/officers/:id/status` | Update officer status |

### Resolution and Feedback

| Method | Endpoint | Description |
| --- | --- | --- |
| PATCH | `/api/complaints/resolution/:id/status` | Officer status update |
| PATCH | `/api/complaints/resolution/:id/confirm` | Citizen confirms or reopens complaint |
| GET | `/api/complaints/resolution/:id/feedback` | Read feedback |
| PATCH | `/api/complaints/resolution/:id/feedback` | Submit feedback |
| GET | `/api/complaints/resolution/analytics` | Administrator analytics |

### Health Check

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server health status |

Additional community support and department assignment endpoints are defined in the respective route modules.

---

## Testing and Debugging

### Backend Automated Tests

```bash
cd server
npm test
```

Final recorded backend test results before deployment:

| Metric | Result |
| --- | --- |
| Total Tests | 45 |
| Passed | 45 |
| Failed | 0 |
| Cancelled | 0 |
| Skipped | 0 |

The automated tests cover:

- User model validation.
- Role and category validation.
- Complaint schema validation.
- Geographic coordinate validation.
- Address-only complaint handling.
- Haversine distance calculations.
- Jaccard text similarity.
- Duplicate matching and candidate ranking.
- Reference normalization.
- Department suggestions.
- Priority scoring.
- Status history.
- Geospatial and compound unique index definitions.

Historical development milestones recorded 19, 39, and 45 passing tests.

The final automated suite passed before deployment. Subsequent production workflows were verified manually.

A Mongoose `validateSync()` deprecation warning was observed during testing. It did not cause test failures and remains a maintenance improvement.

### Frontend Production Build

```bash
cd client
npm run build
```

Result: **Production build successful.**

### Manual Application Testing

The following workflows were tested during development and production verification:

- Citizen registration and login.
- Administrator authentication.
- Officer account creation and login.
- Complaint reporting with photos.
- Duplicate complaint suggestions.
- Community support voting.
- Department assignment.
- Complaint status tracking.
- Officer resolution proof uploads.
- Citizen resolution confirmation.
- Rating and feedback submission.
- Administrator analytics.
- Profile and password management.
- Responsive layouts.
- Cloudinary image uploads.
- Production frontend-backend communication.

### Production Verification

| Component | Status |
| --- | --- |
| Backend Automated Tests | Passed — 45/45 |
| Frontend Build | Successful |
| MongoDB Atlas Connection | Successful |
| Cloudinary Uploads | Verified |
| Render Backend Deployment | Live |
| Vercel Frontend Deployment | Live |
| Manual End-to-End Testing | Completed |

These automated tests and manual checks provide implementation verification but do not constitute an exhaustive security or performance audit.

---

## Production Deployment

CivicPulse is deployed using separate frontend and backend hosting services.

### Deployment Infrastructure

| Component | Platform |
| --- | --- |
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | Cloudinary |
| Source Control | GitHub |

### Backend Deployment — Render

| Configuration | Value |
| --- | --- |
| Branch | `main` |
| Runtime | Node.js 24 |
| Root Directory | `server` |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

The production backend is available at:

https://civicpulse-backend-t6yy.onrender.com

Required production configuration includes:

- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`
- `UPLOAD_STORAGE`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Actual secret values are stored in the hosting environment, not the Git repository.

### Frontend Deployment — Vercel

| Configuration | Value |
| --- | --- |
| Framework | Vite |
| Branch | `main` |
| Root Directory | `client` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Production frontend environment variable:

```env
VITE_API_URL=https://civicpulse-backend-t6yy.onrender.com/api
```

The backend CORS configuration allows the deployed frontend origin:

```text
https://civic-pulse-kohl.vercel.app
```

The `client/vercel.json` configuration supports client-side routing when directly opening or refreshing application routes.

### Cloudinary Integration

Cloudinary provides persistent image storage for newly uploaded complaint photos and resolution evidence in production.

This avoids relying on Render's temporary local filesystem for permanent image storage.

Local storage can still be used for development through the `UPLOAD_STORAGE` configuration.

---

## Current Limitations and Future Improvements

CivicPulse is a functional educational prototype, not an official municipal grievance service.

Current limitations:

- Duplicate detection is heuristic and does not guarantee that two complaints describe the same physical issue.
- GPS accuracy depends on the user's device and browser permissions.
- Department assignment is department-level rather than individual-officer case assignment.
- Password change is supported, but email-based forgotten-password recovery is not implemented.
- Render's free-tier backend may experience delays after inactivity.
- Older images stored locally before the Cloudinary integration are not automatically migrated to cloud storage.
- Automated tests primarily cover models and utility functions; wider API integration and automated end-to-end coverage remain future improvements.

Potential enhancements:

- Ward-wise interactive complaint maps.
- Email and in-app notifications.
- Password recovery.
- Service-level agreement monitoring.
- Department-specific performance reports.
- Multilingual accessibility.
- Additional integration and end-to-end tests.

---

## Project Outcome

CivicPulse demonstrates a complete MERN-stack application addressing a practical civic-service problem.

The project combines:

- Full-stack development.
- REST API design.
- MongoDB data modeling.
- Authentication and authorization.
- Geographic and text-based duplicate detection.
- Community-driven prioritization.
- Department-based complaint resolution.
- Cloud image storage.
- Automated testing and debugging.
- Responsive user interface design.
- Production deployment.
- Documented Code0-assisted development.

The implementation was developed in phases, reviewed, tested, and deployed to a publicly accessible environment.

---

## Developer

**Dandu Aniha**

Developed as part of the **Frigga Cloud Software Developer Intern Technical Assessment**.

### Project Links

- [Live Application](https://civic-pulse-kohl.vercel.app/)
- [GitHub Repository](https://github.com/DanduAniha/CivicPulse)
- [Backend Health Check](https://civicpulse-backend-t6yy.onrender.com/api/health)
- [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)
