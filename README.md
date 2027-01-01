# AI-Based College Enquiry Chatbot

**Institution:** Ramachandra College of Engineering (Autonomous), Eluru, Andhra Pradesh  
**Project Type:** B.Tech CSE Final-Year Academic Project

An interactive, bilingual (English & Telugu) AI-powered college enquiry web application built with React, TypeScript, Tailwind CSS, Express, SQLite, and the Google Gemini API (`@google/genai`).

---

## Features

- **Official College Identity**: Uses the uploaded official Ramachandra College of Engineering circular logo (`/public/assets/aistudio/logo_4d03d1c6.jpeg`) across the navigation bar, homepage, chatbot header, admin portal, and footer.
- **Conversational AI Enquiry Chatbot**: Powered server-side by the Google Gemini API (`gemini-helium` via the Interactions API) grounded strictly in the college SQLite knowledge base, supporting multi-turn conversation history, suggested questions, typing indicator, clear chat, and bilingual English/Telugu responses.
- **Accuracy & Anti-Hallucination Guardrails**: Every knowledge entry carries a clear verification label (`Verified Public Info` vs. `Sample / Verify with Office`). Missing or changing official details (such as annual fees, seat counts, cutoff ranks, placement packages, and faculty rosters) direct students to confirm with the college office.
- **Searchable College Directory & FAQ**: Browse and filter structured information across Admissions, Courses, Departments, Fees, Faculty, Placements, Examinations, Scholarships, Library, Laboratories, Transportation, Hostel, and Contact details.
- **Secure Admin Dashboard**: Protected by server-side password hashing (`scrypt`) and in-memory Bearer session tokens, featuring a one-time first-run admin setup flow, overview statistics, enquiry category analytics, and full CRUD management for College Information entries and FAQs.

---

## Folder Structure

```text
├── public/
│   └── assets/aistudio/logo_4d03d1c6.jpeg   # Official RCE logo asset
├── server/
│   ├── auth.ts                              # scrypt password hashing & bearer session auth
│   ├── db.ts                                # Node 22 SQLite database & parameterized CRUD
│   ├── gemini.ts                            # Server-side Gemini Interactions API integration
│   └── seedData.ts                          # Verified public info & labelled placeholder seed data
├── server.ts                                # Express server + API routes + Vite middleware
├── src/
│   ├── components/
│   │   ├── AdminPage.tsx                    # Admin login/setup, overview, CRUD & logs
│   │   ├── ChatbotPage.tsx                  # Interactive bilingual AI chatbot workspace
│   │   ├── CollegeLogo.tsx                  # Reusable official circular logo component
│   │   ├── DirectoryPage.tsx                # Searchable & filterable info directory
│   │   ├── FaqPage.tsx                      # Searchable bilingual FAQ accordion
│   │   ├── Footer.tsx                       # Institutional footer with contact details
│   │   ├── FormattedMessage.tsx             # Safe React text & link formatter
│   │   ├── HomePage.tsx                     # Homepage hero, snapshot stats, cards & topics
│   │   └── Navbar.tsx                       # Responsive top navigation bar
│   ├── lib/
│   │   ├── api.ts                           # Typed frontend API client
│   │   └── i18n.ts                          # English & Telugu strings and suggested questions
│   ├── types/
│   │   └── college.ts                       # Shared domain TypeScript interfaces
│   ├── App.tsx                              # Root SPA shell and view state
│   ├── index.css                            # Tailwind CSS v4 theme and animations
│   └── main.tsx                             # React entry point
├── .env.example                             # Environment variable template
├── index.html                               # HTML entry point with metadata & Google Fonts
├── package.json                             # Dependencies and npm scripts
└── vite.config.ts                           # Vite configuration
```

---

## Environment Variables

Configure the following variables (see `.env.example`):

- `GEMINI_API_KEY`: Server-side Google Gemini API key (configured via Secrets in AI Studio or `.env`). Never exposed to the browser.
- `ADMIN_PASSCODE` *(optional)*: Server-side admin passcode that overrides the claimed SQLite admin account. Leave blank to use the one-time first-run setup form in the Admin portal.
- `ADMIN_USERNAME` *(optional)*: Username paired with `ADMIN_PASSCODE` (defaults to `admin`).
- `SQLITE_DB_PATH` *(optional)*: Path to the SQLite database file (defaults to `data/rcee_enquiry.db`).

---

## Setup & Execution Instructions

**Prerequisites:** Node.js `v22+` (uses built-in `node:sqlite`).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` using `.env.example` and add your `GEMINI_API_KEY`.
3. Run the development server (Express API + Vite frontend on port `3000`):
   ```bash
   npm run dev
   ```
4. Build and run for production:
   ```bash
   npm run build
   npm start
   ```
5. Type-check the codebase:
   ```bash
   npm run lint
   ```

---

## API Overview

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check |
| `GET` | `/api/info` | Public | Search/filter college information entries |
| `GET` | `/api/faqs` | Public | Search/filter FAQs |
| `POST` | `/api/chat` | Public | Send message to Gemini AI enquiry assistant |
| `GET` | `/api/admin/auth/status` | Public | Check setup/session status |
| `POST` | `/api/admin/auth/setup` | One-time | Claim initial admin account (locks after setup) |
| `POST` | `/api/admin/auth/login` | Public | Authenticate admin and issue bearer session token |
| `POST` | `/api/admin/auth/logout` | Public | Revoke current bearer session token |
| `GET` | `/api/admin/stats` | Admin | Live SQLite analytics & recent enquiries |
| `POST/PUT/DELETE` | `/api/admin/info` | Admin | Create, update, or delete college info |
| `POST/PUT/DELETE` | `/api/admin/faqs` | Admin | Create, update, or delete FAQs |
| `DELETE` | `/api/admin/logs` | Admin | Clear recorded enquiry logs |
