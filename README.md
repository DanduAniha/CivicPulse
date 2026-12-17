# CivicPulse

**A community-driven civic issue reporting, prioritization, and resolution platform.**

**MERN Stack · Code0 AI-assisted development · Community-driven civic technology**

![CivicPulse home page](docs/screenshots/01-home.webp)

*Actual application screenshot from the local development environment.*

CivicPulse connects citizens, department officers, and administrators in a single web application. Citizens report local infrastructure and public-service issues, support existing complaints instead of creating duplicates, and track their progress until resolution. Departments manage their assigned queues, while administrators coordinate complaint routing and monitor civic-service performance.

## AI development experience — Code0

CivicPulse was built for the Frigga Cloud Software Developer Intern assessment using the required [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) to support repository understanding, planning, implementation, and testing.

Code0 was used as a development assistant, not as a substitute for understanding the code. I reviewed the generated files, executed terminal commands, tested application workflows, and made manual corrections before committing changes. The following five activities describe the actual development process.

### Activity 1 — Repository understanding and architecture planning

| | |
| --- | --- |
| **Problem** | Start from a minimal Git repository and organize a two-day MERN implementation into manageable tasks. |
| **Code0 assistance** | Inspected the repository and prepared a feature plan covering the monorepo, database models, authentication, complaint reporting, duplicate detection, voting, routing, analytics, testing, and security. |
| **Independent verification** | Checked the existing repository structure and Git status, reviewed the suggested design, and approved the plan before running implementation tasks. |
| **Outcome** | A phased architecture plan and ordered task tree on the `code0/civicpulse-architecture-plan` branch, with clear deliverables and verification commands. |

### Activity 2 — React/Vite application scaffold

| | |
| --- | --- |
| **Problem** | Establish a functional frontend alongside the Express server without mixing frontend and backend responsibilities. |
| **Code0 assistance** | Generated the React/Vite client scaffold, package scripts, entry files, initial application component, styles, and development API proxy. |
| **Independent verification** | Inspected the created files and checked the frontend build output. Noticed that the overall plan verification initially failed because the existing server still had a placeholder test script. I explicitly reviewed the task outcome rather than treating the successful frontend build as a successful full-project check. |
| **Outcome** | A working `client/` and `server/` structure. The initial server test-script gap was addressed during the subsequent model/testing activity. |

### Activity 3 — MongoDB schemas and model testing

| | |
| --- | --- |
| **Problem** | Define a reliable data model for citizens, department officers, complaints, geospatial locations, status history, and support votes. |
| **Code0 assistance** | Generated the Mongoose User, Complaint, and Vote models, including role and category validation, a geospatial index, a compound unique vote index, and initial validation tests. |
| **Independent verification** | Reviewed all three models, checked the validation rules and index definitions, switched the test setup to the Node.js built-in runner, executed the model tests, and ensured generated MongoDB binaries were ignored by Git. |
| **Outcome** | 19 of 19 model tests passed at this milestone. The models and tests were committed in `461b4d6`. |

### Activity 4 — Authentication and role-specific frontend integration

| | |
| --- | --- |
| **Problem** | Connect React to authenticated Express APIs and present the correct interface for citizens, officers, and administrators. |
| **Code0 assistance** | Assisted in building the Axios JWT API service, authentication context, login/register pages, protected routes, navigation, and role-specific dashboard components. |
| **Independent verification** | Tested citizen registration and login, seeded and signed in as an administrator, created an officer and verified officer login, and checked protected page navigation. Executed the backend tests and frontend build during the Phase A verification milestone. |
| **Outcome** | Functional role-based application access and dashboard foundations, with relevant commits including `c767489`, `2549f01`, `16bf059`, and `4071b2a`. |

### Activity 5 — Complaint workflow, duplicate detection, and debugging

| | |
| --- | --- |
| **Problem** | Allow citizens to submit and find civic complaints while reducing repeated reports and handling address-only submissions. |
| **Code0 assistance** | Assisted with the complaint workflow implementation, reporting and tracking interfaces, upload handling, duplicate-matching utilities, and test development. Used the extension during investigation of complaint and dashboard issues. |
| **Independent verification** | Ran the regression tests, inspected API behavior, tested complaint creation with photos and addresses, and checked duplicate suggestions and reference-based tracking in the browser. Reviewed and corrected issues after testing, including malformed GeoJSON handling and route/navigation behavior. |
| **Outcome** | A working complaint-reporting and duplicate-suggestion workflow, with 39 passing automated tests at an intermediate milestone and 45 passing tests after subsequent refinements. Additional features were integrated manually and require a fresh final test run. |

### Code0-assisted development workflow

```mermaid
flowchart LR
    A[Code0 repository analysis] --> B[Architecture plan]
    B --> C[Human approval]
    C --> D[Task implementation]
    D --> E[Review changes and test]
    E --> F{Checks passed?}
    F -->|No| G[Debug and refine]
    G --> E
    F -->|Yes| H[Commit and push]
```

The initial architecture plan and early implementation tasks were completed with Code0 assistance. When its daily API limit was reached, later enhancements and UI refinements were completed manually with additional AI-assisted guidance, reviewed, and integrated into the same project. The activities above distinguish Code0's contribution from the independent verification and follow-up implementation.

### Development evidence

| Git commit | Verified development milestone |
| --- | --- |
| `461b4d6` | Mongoose models and 19 passing unit tests |
| `c767489` | Axios API service with JWT handling |
| `2549f01` | Protected routes, navigation, landing page, and router wiring |
| `16bf059` | Phase A test and build verification |
| `4071b2a` | Role-specific dashboard pages |

The complete implementation sequence is available in the Git history. The counts above describe historical test milestones, not a guarantee about the final revision.

<!-- Optional: uncomment after adding actual, sanitized Code0 screenshots to docs/screenshots/.
![Code0 architecture plan](docs/screenshots/codezero-plan.png)
![Code0 task execution](docs/screenshots/codezero-tasks.png)
-->

## Application preview

The following screenshots show the running CivicPulse application, using local development and demonstration complaint data.

### Public experience

| Sign-in page | Citizen registration |
| --- | --- |
| ![Sign-in page](docs/screenshots/02-login.webp) | ![Citizen registration page](docs/screenshots/03-register.webp) |

*The public authentication pages use a shared split-screen design.*

### Citizen experience

| Citizen dashboard | Report an issue |
| --- | --- |
| ![Citizen dashboard](docs/screenshots/04-citizen-dashboard.webp) | ![Complaint reporting form](docs/screenshots/05-report-issue.webp) |

| Duplicate detection | Community support |
| --- | --- |
| ![Location and text-based duplicate suggestions](docs/screenshots/06-duplicate-detection.webp) | ![Community complaint details, priority and support](docs/screenshots/07-community-support.webp) |

### Complaint tracking

![Complaint reference search and status timeline](docs/screenshots/08-track-status.webp)

*Residents can search by complaint reference and follow progress through the status timeline.*

### Administrator analytics

![Admin analytics with complaint status, department distribution and satisfaction](docs/screenshots/09-admin-analytics.webp)

*The dashboard displays live counts and satisfaction metrics for the demonstration dataset.*

## Problem statement

Civic complaints are often reported through disconnected channels, making it difficult to identify repeated reports, prioritize urgent issues, assign responsibility, and communicate progress to residents.

CivicPulse addresses these challenges through:

- Structured complaint reporting with photos and location information.
- Location-aware duplicate detection to reduce repeated complaints.
- Community support and transparent, rule-based prioritization.
- Department-scoped complaint queues and accountable status updates.
- Before-and-after resolution evidence and citizen satisfaction feedback.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, Lucide React, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt.js |
| Validation and security | express-validator, Helmet, CORS, express-rate-limit |
| File uploads | Multer, local file storage, image signature validation |
| Testing | Node.js built-in test runner |
| Version control and development assistance | Git, GitHub, Code0 |

## Core features

### Citizen

- Register and sign in with password validation and protected account access.
- Report civic issues with a title, description, category, photos, and GPS or a manually entered address.
- Review potential duplicate complaints before submitting a new report.
- Browse community complaints and support or withdraw support for an existing issue.
- Track personal complaints using a reference ID and status history.
- View before-and-after resolution photos.
- Confirm a resolution or reopen an unresolved issue with a note.
- Submit a one-time 1–5 star rating and optional feedback after closing a complaint.
- View profile details and change passwords.

### Department officer

- Sign in using an account created by an administrator.
- View complaints assigned to the officer's department.
- Review assigned, pending, and resolved complaint queues.
- Update complaint status with action notes.
- Upload resolution proof photos when marking an issue as resolved.
- View read-only citizen ratings and feedback for the department's closed complaints.

### Administrator

- Create department officer accounts and manage their active/inactive status.
- Review reported complaints and assign them to relevant departments.
- Use suggested department routing based on complaint category.
- Monitor complaint totals, status distribution, department-wise distribution, and resolution rate.
- View high-priority pending complaints and aggregate citizen satisfaction scores.

## Complaint lifecycle

```mermaid
flowchart TD
    A[Citizen reports an issue] --> B{Potential duplicate?}
    B -->|Support existing issue| C[Existing complaint receives support]
    B -->|New or separate issue| D[Complaint opened]
    C --> E[Priority score updated]
    D --> F[Admin assigns department]
    F --> G[Officer starts review]
    G --> H[Officer marks resolved with proof photos]
    H --> I{Citizen confirms resolution?}
    I -->|Yes| J[Complaint closed]
    I -->|No, reopen with reason| G
    J --> K[Optional rating and feedback]
```

| Status | Meaning |
| --- | --- |
| `open` | Complaint has been submitted and awaits action. |
| `in_review` | The assigned department is reviewing or addressing the issue. |
| `resolved` | The department has marked the issue as fixed; citizen confirmation is pending. |
| `closed` | The citizen has confirmed the resolution. |

A reopened complaint returns to `in_review`, retaining its earlier status history and resolution evidence.

## System architecture

```mermaid
flowchart LR
    U[Citizen / Officer / Admin] --> R[React frontend]
    R -->|HTTP REST API + JWT| E[Express backend]
    E --> M[Authentication and role checks]
    M --> S[Controllers and business logic]
    S --> D[(MongoDB Atlas)]
    S --> F[Local complaint and resolution images]
```

- The React client provides role-specific pages and reusable complaint components.
- Axios communicates with the backend REST API.
- Express middleware authenticates requests, validates inputs, and checks permissions.
- Mongoose models store users, complaints, support votes, status history, and feedback.
- Uploaded images are stored locally and associated with complaint records.

## Key algorithms and engineering decisions

### 1. Location-aware duplicate detection

Rather than relying on paid AI services, CivicPulse uses an interpretable matching approach:

1. **Category filtering:** Compare complaints of the same category.
2. **Location proximity:** When both complaints contain GPS coordinates, calculate their geographic distance using the Haversine formula.
3. **Text similarity:** Normalize and tokenize complaint text, then calculate Jaccard similarity between token sets.
4. **Address fallback:** When GPS coordinates are unavailable, compare locality and text similarity.
5. **Candidate ranking:** Present the most relevant active matches so the citizen can support an existing complaint or submit separately.

The default proximity threshold is 200 metres, and the default text similarity threshold is 0.5. These are configurable through the server environment.

Duplicate detection provides suggestions rather than automatically merging complaints. This helps avoid incorrectly combining distinct issues.

### 2. Priority scoring

CivicPulse combines category severity, community support, and complaint age into a deterministic priority score.

```text
Priority score = category severity + capped support contribution + capped age contribution
```

The score is bounded between 0 and 100. Higher-priority issues appear earlier in the relevant complaint queues. The server calculates priority rather than trusting values supplied by the client.

### 3. Department routing

| Complaint category | Suggested department |
| --- | --- |
| Roads / Potholes | Roads |
| Garbage | Sanitation |
| Water leakage | Water |
| Streetlights | Streetlights |
| Drainage | Drainage |
| Other | Administrator review |

The category suggests a department; the administrator controls the final assignment. Department officers are restricted to their assigned department's workflow.

### 4. Data integrity and access control

- Public registration creates citizen accounts only.
- Passwords are hashed with bcrypt before storage.
- Protected endpoints verify JWTs and applicable role permissions.
- A compound unique index on the user and complaint prevents duplicate support votes.
- Officer status updates are department-scoped and checked against permitted transitions.
- Only the reporting citizen can confirm or reopen their complaint.
- Only the reporting citizen can submit feedback for their closed complaint, once.
- Officers can read feedback for their own department without editing it.
- Complaint image uploads enforce file count, size, and supported-format restrictions; file signatures are checked.
- Sensitive environment variables and runtime uploads should not be committed to Git.

## Project structure

```text
CivicPulse/
├── client/
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable UI, complaint and layout components
│   │   ├── context/            # Authentication state
│   │   ├── pages/              # Public pages and role-specific dashboards
│   │   ├── services/           # API client
│   │   ├── App.jsx              # Application routes
│   │   └── index.css           # Shared styles
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── controllers/            # Request handling and workflow logic
│   ├── middleware/             # Authentication, uploads, error handling
│   ├── models/                 # User, Complaint and Vote schemas
│   ├── routes/                 # REST API endpoints
│   ├── seeds/                  # Initial administrator setup
│   ├── tests/                  # Automated tests
│   ├── utils/                  # Duplicate detection and shared utilities
│   ├── .env.example
│   ├── index.js                # Server entry point
│   └── package.json
├── docs/
│   └── screenshots/            # Application and development evidence
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 24 recommended (the development environment uses Node.js 24).
- npm and Git.
- A MongoDB Atlas cluster or accessible MongoDB deployment. Use a replica-set-capable deployment for functionality that requires transactions.
- A modern web browser.

### 1. Clone the repository

```bash
git clone https://github.com/DanduAniha/CivicPulse.git
cd CivicPulse
```

If the latest implementation is still on the development branch rather than merged into the default branch, check it out:

```bash
git switch code0/civicpulse-architecture-plan
```

### 2. Configure the backend

```bash
cd server
npm ci
cp .env.example .env
```

Update `server/.env` using the existing example file as the configuration reference.

| Configuration | Purpose |
| --- | --- |
| MongoDB connection URI | Connects the server to the database. |
| `JWT_SECRET` | A strong, unique secret used to sign authentication tokens. |
| `JWT_EXPIRES_IN` | Token lifetime. |
| Server port | Backend development server port, normally 3000. |
| Allowed frontend origin | Permitted frontend origin for CORS, normally http://localhost:5173. |
| Administrator credentials | Initial admin email and password for the seed script. |
| `DUPLICATE_DISTANCE_METERS` | Optional duplicate-matching distance threshold (default: 200). |
| `DUPLICATE_SIMILARITY_THRESHOLD` | Optional text similarity threshold (default: 0.5). |

Use the exact variable names in `server/.env.example` and the server configuration. Never commit real credentials or reuse a production secret.

For Atlas, configure a database user and allow your development machine's IP address in the cluster's network access settings.

### 3. Create the initial administrator

From the server directory, after configuring the seed credentials:

```bash
npm run seed
```

The administrator can then sign in and create department officer accounts. Citizens register independently through the public registration page.

### 4. Start the backend

```bash
npm run dev
```

Backend: http://localhost:3000

### 5. Start the frontend

Open a second terminal from the project root:

```bash
cd client
npm ci
npm run dev
```

Frontend: http://localhost:5173

The Vite development proxy forwards API requests to the local Express server. For a separately hosted frontend, configure `VITE_API_URL` to point to the backend API and configure the backend's allowed origin.

> The configuration-copy commands are intended for a fresh clone. Do not overwrite an already configured `.env` file.

## Selected API endpoints

All paths below are relative to the backend origin. Protected endpoints require an Authorization header containing a valid Bearer token.

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a citizen account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current authenticated user |
| POST | `/api/admin/officers` | Admin: create officer |
| GET | `/api/admin/officers` | Admin: list officers |
| PATCH | `/api/admin/officers/:id/status` | Admin: update officer account status |
| POST | `/api/complaints/duplicates/check` | Citizen: check for potential duplicates |
| POST | `/api/complaints` | Citizen: create complaint |
| GET | `/api/complaints` | Authenticated community feed |
| GET | `/api/complaints/mine` | Citizen: own complaints |
| GET | `/api/complaints/admin` | Admin: complaint review list |
| GET | `/api/complaints/:id` | Authenticated complaint detail, subject to permissions |
| PATCH | `/api/complaints/resolution/:id/status` | Assigned department officer: update complaint status |
| PATCH | `/api/complaints/resolution/:id/confirm` | Reporting citizen: confirm or reopen resolution |
| GET | `/api/complaints/resolution/:id/feedback` | Reporting citizen or assigned department officer: read feedback |
| PATCH | `/api/complaints/resolution/:id/feedback` | Reporting citizen: submit one-time feedback |
| GET | `/api/complaints/resolution/analytics` | Admin: analytics |

Additional support, department assignment, and account-management routes are defined in the corresponding route modules under `server/routes/`.

## Testing

Run the backend automated tests:

```bash
cd server
npm test
```

The model and utility tests cover schema validation, coordinate handling, reference normalization, geospatial calculations, duplicate matching, department suggestions, priority scoring, status history, and index definitions.

Historical development checkpoints recorded 19, 39, and 45 passing tests. Run the suite again on the final submitted revision; the historical counts do not include all later enhancements. The earlier test runs reported a Mongoose `validateSync()` deprecation warning, which is a maintenance item rather than a test failure.

Verify the production frontend build:

```bash
cd client
npm run build
```

Run these commands from the project root in separate shells, or return to the project root before switching directories.

### End-to-end demo checklist

- Register a citizen and create an officer using the admin account.
- Submit a complaint with a photo and a manual address or GPS location.
- Submit a similar report and review the duplicate suggestions.
- Support an existing issue and confirm the count and priority update.
- Assign a complaint to its appropriate department.
- Sign in as an officer and move the complaint into review.
- Resolve the complaint with a note and proof photo.
- Confirm the resolution as the reporting citizen, or reopen with a reason.
- Submit a rating and check that the relevant officer can read it.
- Verify complaint analytics and citizen satisfaction on the admin dashboard.
- Confirm unrelated accounts cannot perform department-scoped or owner-only actions.

## Current scope and future improvements

CivicPulse is a working educational prototype, not an official municipal grievance service.

- Password change is available for authenticated accounts. Email-based forgotten-password recovery is a possible future enhancement.

- Duplicate matching is heuristic, not a guarantee that two complaints describe the same issue.
- Browser-provided GPS accuracy varies; manual addresses remain available.
- Complaint and resolution images currently use local storage. A production deployment should use persistent storage or an object-storage service and review upload and privacy policies.
- Department assignment is department-level rather than individual-officer case assignment.
- Future improvements could include ward-wise maps, notifications, service-level tracking, and department-specific satisfaction analytics.

## Repository

[GitHub — DanduAniha/CivicPulse](https://github.com/DanduAniha/CivicPulse)
