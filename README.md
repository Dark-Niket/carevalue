<div align="center">

# CAREWEAVE

**Unpaid-caregiver protection planning, replacement-cost estimation, and benefit-design simulation**

[![Status](https://img.shields.io/badge/Status-Prototype%20(Frontend%20Implemented)-3B1F5E?style=for-the-badge)](CAREWEAVE.md)
[![React](https://img.shields.io/badge/React-18.3-C81E6E?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-0D9488?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-D97706?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-3B1F5E?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Vitest-3%20Passing-0D9488?style=for-the-badge&logo=vitest&logoColor=white)](frontend/src/test/careweave.test.tsx)

*Conventional protection is often sized by salary or earned income. CAREWEAVE explores household protection sized around the replacement cost of unpaid caregiving.*

[Overview](#the-problem) • [Features](#core-features) • [Architecture](#system-architecture) • [API Contract](#api-documentation) • [Setup](#installation-and-setup) • [Disclaimer](#disclaimer)

</div>

---

## Visual Showcase

> **Repository note:** Live application screenshots have not yet been committed to this repository. The interactive React + TypeScript interface is fully implemented in [`frontend/`](frontend/) and can be explored locally in **Demo API** mode (no backend required).

CAREWEAVE guides users through a **6-step planning wizard** styled with a deep-purple (`#3B1F5E`), magenta (`#C81E6E`), teal (`#0D9488`), and warm-amber (`#D97706`) palette:

| Step | Screen | Implemented UI & Functionality |
|---|---|---|
| **0** | **Landing Page** | Value-proposition hero, 3-step overview cards, and a **Load sample household** quick-demo trigger ([`LandingPage.tsx`](frontend/src/pages/LandingPage.tsx)). |
| **1** | **Household Setup** | Optional household display name, dependant count (`0–30`), planning notes, INR currency display, and privacy notice ([`HouseholdSetupPage.tsx`](frontend/src/pages/HouseholdSetupPage.tsx)). |
| **2** | **Care Mapper** | Add, edit, and remove activities across 4 categories with daily hours (`> 0` to `24`), editable hourly rates, and live total-hours summary ([`CareMapperPage.tsx`](frontend/src/pages/CareMapperPage.tsx)). |
| **3** | **Impact Dashboard** | Daily, monthly (`30d`), and annual (`365d`) KPI cards, interactive Recharts **Bar** & **Donut** category charts, and activity breakdown table ([`ImpactDashboardPage.tsx`](frontend/src/pages/ImpactDashboardPage.tsx)). |
| **4** | **Benefit Simulator** | Lump-sum vs. monthly-support mode toggle, scenario comparison across `₹3,00,000`, `₹5,00,000`, `₹10,00,000`, custom amount input, coverage-months chart, and horizon slider ([`BenefitSimulatorPage.tsx`](frontend/src/pages/BenefitSimulatorPage.tsx)). |
| **5** | **Assessment Summary** | Consolidated print-friendly (`window.print()`) report of household details, replacement costs, selected benefit scenario, and methodology safeguards ([`SummaryPage.tsx`](frontend/src/pages/SummaryPage.tsx)). |

---

## The Problem

Unpaid caregivers perform essential daily work—supervising children, assisting elderly family members, cooking, cleaning, and coordinating household logistics. Despite its central role in keeping a household functioning:

- **Income-centric protection models overlook unpaid care:** Conventional life-protection conversations are typically anchored to salary or earned income, leaving households without a clear way to measure the financial impact of losing an unpaid caregiver.
- **Care responsibilities are invisible in household budgets:** Because no salary changes hands, families rarely quantify the cumulative hours or the practical cost of hiring replacement services across multiple care categories.
- **Benefit sizing lacks transparency:** Even when families consider financial protection, they often lack an accessible tool to test how a hypothetical benefit amount relates to ongoing monthly care-replacement expenses.

**CAREWEAVE's focus:** Give households a transparent, respectful, assumption-driven way to map caregiving work, estimate hypothetical replacement-service costs, and explore how illustrative benefit structures might cover those costs—without reducing a caregiver's human worth to a monetary figure.

---

## Our Solution

CAREWEAVE structures unpaid-care planning into a clear five-stage workflow:

1. **Configure household information** — Record minimal non-sensitive context (optional display name, number of dependants, and planning notes).
2. **Record caregiving activities** — Log daily caregiving tasks across structured categories with hours per day and configurable hourly replacement rates.
3. **Estimate replacement-care costs** — Compute daily, monthly (`30`-day), and annual (`365`-day) replacement-service estimates per activity, per category, and in total.
4. **View the economic impact** — Inspect interactive category charts, period comparisons, and activity-level cost breakdowns alongside rate-source labels.
5. **Explore hypothetical benefit scenarios** — Test lump-sum or fixed monthly-support benefit amounts to estimate how many months of replacement care they could cover.

---

## Core Features

### Implemented Features (Current `developer-1/frontend` Branch)

- **Household Setup:** Captures optional display name (up to 80 characters), integer dependant count (`0–30`), and optional notes with inline validation. Explicitly avoids collecting PII, financial accounts, or medical data.
- **Care Activity Mapping:** Full create, edit, and delete workflow for caregiving activities with field-level validation (`0 < hours_per_day <= 24`, `rate_per_hour >= 0`), automatic category-based default labels, and a one-click **Load sample household** fixture.
- **Canonical Care Categories:**
  - `childcare` — **Childcare** (supervision, school support, daily routines)
  - `eldercare` — **Eldercare** (companionship, mobility help, daily assistance)
  - `household` — **Household** (cleaning, cooking, laundry, routine upkeep)
  - `support` — **Practical support** (errands, scheduling, coordination, transport)
- **Daily, Monthly & Annual Cost Calculations:** Computes per-activity, per-category, and total replacement-cost estimates using `30`-day monthly and `365`-day annual planning assumptions, formatted in Indian Rupees (`INR` / `₹`) with `en-IN` grouping.
- **Impact Dashboard & Visualisations:** Summary KPI cards, interactive **Recharts** bar and donut charts with a period switcher (`Daily`, `Monthly`, `Annual`), an activity breakdown table, and dedicated loading, error, and empty states.
- **Hypothetical Benefit Scenario Comparison:** Compares illustrative lump-sum or monthly-support benefit amounts (`₹3,00,000`, `₹5,00,000`, `₹10,00,000`, plus custom amounts), visualises coverage duration in months, handles zero-cost edge cases safely (`null` with explanation), and includes a configurable horizon slider.
- **Dual API Mode (`Live API` / `Demo API`):** Header toggle switches seamlessly between HTTP requests to a FastAPI backend (`VITE_API_BASE_URL`) and an in-browser contract-compliant mock engine ([`mockApi.ts`](frontend/src/services/mockApi.ts)).
- **Print-Ready Summary & Safeguards:** Consolidated assessment summary with browser print support (`no-print` utility classes) and persistent methodology disclaimers on every result view.

### Planned Features (Specified in [`CAREWEAVE.md`](CAREWEAVE.md))

- **FastAPI Backend Service (`backend/`):** Authoritative Python calculation and validation service exposing `/health`, `/api/v1/rates`, `/api/v1/calculate`, and `/api/v1/benefit-scenarios`.
- **SQLite Persistence (Optional Prototype Storage):** Lightweight persistence for saving and revisiting demo household assessments.
- **Dedicated Backend Contract & Unit Tests (`pytest`):** Server-side test suite verifying rounding, edge cases, and Pydantic schemas.

---

## System Architecture

CAREWEAVE is architected with a strict separation between **presentation/state** (React + TypeScript) and **calculation/API contracts** (shared JSON schemas defined in [`careweave.ts`](frontend/src/types/careweave.ts) and [`CAREWEAVE.md`](CAREWEAVE.md)).

- **Frontend:** React 18 SPA bundled with Vite, styled with Tailwind CSS v4, managing wizard navigation and assessment state via [`CareWeaveContext.tsx`](frontend/src/context/CareWeaveContext.tsx).
- **API Communication:** [`api.ts`](frontend/src/services/api.ts) wraps `fetch` calls with typed error handling (`ApiClientError`, network-failure detection) and routes either to `VITE_API_BASE_URL` (**Live API**) or [`mockApi.ts`](frontend/src/services/mockApi.ts) (**Demo API**).
- **Calculation Engine:** Currently executed via the contract-compliant TypeScript engine in [`mockApi.ts`](frontend/src/services/mockApi.ts) when Demo API is active; designed to delegate authoritatively to the FastAPI calculation & benefit-scenario services once `backend/` is merged.
- **Data Storage:** Ephemeral in-memory React state during the session (no PII or browser persistence required in Phase 1); optional SQLite persistence is planned on the backend.

```mermaid
flowchart LR
    User["User Browser"] --> UI["React + Vite + TypeScript UI<br/>(6-Step Wizard + Recharts)"]
    UI --> Ctx["CareWeaveContext<br/>(State & Wizard Flow)"]
    Ctx --> Client["API Client<br/>(frontend/src/services/api.ts)"]

    Client -- "Demo API Mode<br/>(Implemented)" --> Mock["Local Mock Engine<br/>(mockApi.ts + sampleData.ts)"]
    Client -. "Live API Mode<br/>(REST / JSON — Planned)" .-> FastAPI["FastAPI Backend<br/>(http://localhost:8000)"]

    FastAPI -.-> CalcSvc["Care Calculation Service"]
    FastAPI -.-> BenSvc["Benefit Scenario Service"]
    FastAPI -.-> DB[("SQLite<br/>(Optional Planned)")]
```

---

## Technology Stack

| Layer | Technology | Purpose | Status |
|---|---|---|---|
| **Frontend** | ![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) | Component UI, strict typing, utility styling | Implemented |
| **Visualisation** | ![Recharts](https://img.shields.io/badge/Recharts-2.15-C81E6E?style=flat-square) ![Lucide](https://img.shields.io/badge/Lucide_Icons-0.475-3B1F5E?style=flat-square) | Category bar/donut charts, benefit comparison charts, accessible icons | Implemented |
| **Build & Tooling** | ![Vite](https://img.shields.io/badge/Vite-4.3_Plugin-646CFF?style=flat-square&logo=vite&logoColor=white) ![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?style=flat-square&logo=eslint&logoColor=white) | Fast dev server, bundling, linting, `tsc --noEmit` | Implemented |
| **Testing** | ![Vitest](https://img.shields.io/badge/Vitest-3.0-6E9F18?style=flat-square&logo=vitest&logoColor=white) ![Testing Library](https://img.shields.io/badge/Testing_Library-16.2-E33332?style=flat-square) | Unit calculation contract tests & jsdom UI journey tests | Implemented |
| **Backend** | ![FastAPI](https://img.shields.io/badge/FastAPI-Planned-009688?style=flat-square&logo=fastapi&logoColor=white) ![Python](https://img.shields.io/badge/Python-Planned-3776AB?style=flat-square&logo=python&logoColor=white) | Authoritative REST API & Pydantic validation | Planned (`CAREWEAVE.md`) |
| **Database** | ![SQLite](https://img.shields.io/badge/SQLite-Planned-003B57?style=flat-square&logo=sqlite&logoColor=white) | Optional lightweight persistence for demo assessments | Planned (`CAREWEAVE.md`) |

---

## Project Structure

```text
carevalue/
├── CAREWEAVE.md                        # Authoritative product & API specification
├── README.md                           # Project documentation
├── .env.example                        # Frontend environment variable template
├── .gitignore                          # Git ignore rules
└── frontend/
    ├── package.json                    # Dependencies and npm scripts
    ├── index.html                      # HTML entry point
    ├── vite.config.ts                  # Vite & Vitest configuration
    ├── eslint.config.js                # ESLint 9 flat configuration
    ├── tsconfig.json                   # TypeScript project references
    └── src/
        ├── App.tsx                     # Root wizard shell and step routing
        ├── main.tsx                    # React DOM entry point
        ├── index.css                   # Tailwind CSS v4 & print styles
        ├── components/
        │   ├── layout/                 # Header (API toggle), StepperNav, Footer
        │   └── ui/                     # Reusable Alert, Badge, Button, Card, DisclaimerBanner
        ├── context/
        │   └── CareWeaveContext.tsx    # Global household, activity, and calculation state
        ├── data/
        │   └── sampleData.ts           # Category metadata, illustrative rates, worked fixture
        ├── pages/
        │   ├── LandingPage.tsx         # Step 0: Overview & sample household loader
        │   ├── HouseholdSetupPage.tsx  # Step 1: Household context form
        │   ├── CareMapperPage.tsx      # Step 2: Activity CRUD & validation
        │   ├── ImpactDashboardPage.tsx # Step 3: Cost KPIs, Recharts charts, tables
        │   ├── BenefitSimulatorPage.tsx# Step 4: Lump-sum & monthly-support simulator
        │   └── SummaryPage.tsx         # Step 5: Print-friendly assessment summary
        ├── services/
        │   ├── api.ts                  # Fetch client + Live/Demo API router
        │   └── mockApi.ts              # Contract-compliant local calculation engine
        ├── test/
        │   ├── careweave.test.tsx      # Calculation contract & E2E UI journey tests
        │   └── setup.ts                # Vitest + jest-dom setup
        ├── types/
        │   └── careweave.ts            # Shared TypeScript request/response interfaces
        └── utils/
            └── format.ts               # INR currency, hours, and coverage-month formatters
```

---

## Calculation Methodology

### Replacement-Cost Formulas

For each caregiving activity $i$:

$$\text{Daily Cost}_i = \text{Hours per Day}_i \times \text{Hourly Replacement Rate}_i$$

$$\text{Monthly Cost}_i = \text{Daily Cost}_i \times 30$$

$$\text{Annual Cost}_i = \text{Daily Cost}_i \times 365$$

Total household replacement costs are the sum across all submitted activities, with currency values rounded to two decimal places internally and displayed in whole rupees (`INR`) via `Intl.NumberFormat('en-IN')`.

### Benefit Coverage Duration

For a hypothetical benefit amount:

- **Lump-sum mode:** $\text{Coverage Months} = \dfrac{\text{Benefit Amount}}{\text{Estimated Monthly Replacement Cost}}$
- **Monthly-support mode:** $\text{Coverage Months} = \dfrac{\text{Benefit Amount}}{\text{Monthly Support Amount}}$

If the denominator is `0` or non-positive, the engine returns `null` (`"Not calculable"`) with an explanatory message instead of dividing by zero.

### Assumptions & Worked Example

- **Illustrative & configurable rates:** Starter rates in [`sampleData.ts`](frontend/src/data/sampleData.ts) are labelled *"Illustrative sample rates — not verified market quotations"* (`Childcare: ₹100/hr`, `Eldercare: ₹150/hr`, `Household: ₹80/hr`, `Practical support: ₹100/hr`) and can be edited per activity.
- **Overlapping service hours:** Recorded hours represent replacement-service hours across categories and may overlap (they are not assumed to be performed sequentially by one person).
- **Fixed planning periods:** Monthly (`30` days) and annual (`365` days) figures are planning estimates, not calendar-specific invoices.

Using the built-in worked example (`SAMPLE_ACTIVITIES` in [`sampleData.ts`](frontend/src/data/sampleData.ts)):

| Activity | Category | Hours / Day | Illustrative Rate | Daily Cost | Monthly (`30d`) | Annual (`365d`) |
|---|---|---:|---:|---:|---:|---:|
| Child supervision | `childcare` | 4 | ₹100/hr | ₹400 | ₹12,000 | ₹1,46,000 |
| Daily assistance | `eldercare` | 3 | ₹150/hr | ₹450 | ₹13,500 | ₹1,64,250 |
| Household tasks | `household` | 3 | ₹80/hr | ₹240 | ₹7,200 | ₹87,600 |
| **Total** | **3 activities** | **10 hrs/day** | — | **₹1,090** | **₹32,700** | **₹3,97,850** |

At `₹32,700/month`, a hypothetical `₹5,00,000` lump-sum benefit yields **`15.29 months`** of estimated replacement-care coverage.

---

## API Documentation

The frontend ([`api.ts`](frontend/src/services/api.ts)) and local mock engine ([`mockApi.ts`](frontend/src/services/mockApi.ts)) implement the shared REST/JSON contract defined in [`CAREWEAVE.md`](CAREWEAVE.md).

> **Note:** In **Demo API** mode, these endpoints are served locally in-browser by `mockApi.ts`. In **Live API** mode, requests target `VITE_API_BASE_URL` (default `http://localhost:8000`).

### 1. Health Check

- **Endpoint:** `GET /health`
- **Purpose:** Verify API availability.
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "careweave-api"
}
```

### 2. Get Illustrative Sample Rates

- **Endpoint:** `GET /api/v1/rates`
- **Purpose:** Retrieve default illustrative hourly rates and disclaimer text.
- **Response (`200 OK`):**
```json
{
  "currency": "INR",
  "rate_basis": "illustrative_sample",
  "disclaimer": "Illustrative sample rates — not verified market quotations.",
  "rates": [
    { "category": "childcare", "label": "Childcare", "rate_per_hour": 100 },
    { "category": "eldercare", "label": "Eldercare", "rate_per_hour": 150 },
    { "category": "household", "label": "Household", "rate_per_hour": 80 },
    { "category": "support", "label": "Practical support", "rate_per_hour": 100 }
  ]
}
```

### 3. Calculate Replacement Costs

- **Endpoint:** `POST /api/v1/calculate`
- **Purpose:** Compute daily, monthly, and annual replacement costs by activity and category.
- **Validation:** `hours_per_day` must be finite, `> 0`, and `<= 24`; `rate_per_hour` must be finite and `>= 0`. Empty `care_activities` returns zero totals. Invalid inputs return an error (`{ "detail": "..." }`).
- **Request:**
```json
{
  "household": {
    "display_name": "Sample household (Demo)",
    "dependants": 3
  },
  "care_activities": [
    {
      "id": "activity-1",
      "category": "childcare",
      "label": "Child supervision",
      "hours_per_day": 4,
      "rate_per_hour": 100,
      "rate_source": "illustrative_sample"
    }
  ]
}
```
- **Response (`200 OK`):**
```json
{
  "currency": "INR",
  "period_assumptions": { "monthly_days": 30, "annual_days": 365 },
  "totals": { "daily": 400, "monthly": 12000, "annual": 146000 },
  "category_breakdown": [
    { "category": "childcare", "label": "Childcare", "daily": 400, "monthly": 12000, "annual": 146000 }
  ],
  "activity_breakdown": [
    {
      "activity_id": "activity-1",
      "category": "childcare",
      "label": "Child supervision",
      "hours_per_day": 4,
      "rate_per_hour": 100,
      "daily": 400,
      "monthly": 12000,
      "annual": 146000
    }
  ],
  "total_hours_per_day": 4,
  "activity_count": 1,
  "disclaimer": "Estimates are based on entered or illustrative replacement-service rates. They are not verified quotations."
}
```

### 4. Simulate Benefit Scenario

- **Endpoint:** `POST /api/v1/benefit-scenarios`
- **Purpose:** Estimate how many months a hypothetical benefit amount could cover monthly replacement-care costs.
- **Validation:** `benefit_amount` must be finite and `> 0`. `payment_style` must be `"lump_sum"` or `"monthly_support"`. Zero monthly cost or zero monthly support safely returns `estimated_coverage_months: null` with an `explanation`.
- **Request:**
```json
{
  "estimated_monthly_replacement_cost": 32700,
  "benefit_amount": 500000,
  "payment_style": "lump_sum"
}
```
- **Response (`200 OK`):**
```json
{
  "currency": "INR",
  "benefit_amount": 500000,
  "estimated_monthly_replacement_cost": 32700,
  "payment_style": "lump_sum",
  "estimated_coverage_months": 15.29,
  "assumptions": [
    "The benefit amount is hypothetical.",
    "The monthly replacement cost is an estimate.",
    "No premium, eligibility, or policy approval is calculated."
  ],
  "disclaimer": "This is an illustrative benefit-design scenario, not an insurance quote or recommendation."
}
```

---

## Installation and Setup

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/Dark-Niket/carevalue.git
cd carevalue
git checkout developer-1/frontend
```

### 2. Configure Environment (Optional)

Copy `.env.example` to `frontend/.env` if you want to start in Demo API mode by default or point to a custom backend URL:

```bash
cp .env.example frontend/.env
```

`.env.example` defaults:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK_API=false
```

> **Tip:** Set `VITE_USE_MOCK_API=true` in `frontend/.env` to launch directly in **Demo API** mode, or click the **Live API / Demo API** pill in the top header at runtime.

### 3. Install Frontend Dependencies & Start Dev Server

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL printed in your terminal (typically **`http://localhost:5173`**).

### 4. Backend Setup (Planned)

The FastAPI backend (`backend/`) is specified in [`CAREWEAVE.md`](CAREWEAVE.md) and is not yet included in this branch. Once added, it is expected to run on `http://localhost:8000` with CORS enabled for `http://localhost:5173`.

---

## Testing

All frontend tests, linting, typechecking, and production builds run from the `frontend/` directory:

```bash
cd frontend

# Run unit & UI journey tests (Vitest + React Testing Library)
npm test

# Run ESLint
npm run lint

# Run TypeScript typechecking
npm run typecheck

# Build production bundle
npm run build
```

### What `careweave.test.tsx` Covers

Located at [`frontend/src/test/careweave.test.tsx`](frontend/src/test/careweave.test.tsx):

1. **Replacement-cost calculation contract:** Verifies that `SAMPLE_ACTIVITIES` produces exact totals (`₹1,090` daily, `₹32,700` monthly, `₹397,850` annual, `10` hrs/day, `3` activities) and `en-IN` INR formatting.
2. **Benefit scenario & zero-cost guard:** Verifies `15.29` months for `₹5,00,000` at `₹32,700/month`, and confirms `estimated_coverage_months: null` with a non-empty `explanation` when monthly cost is `0`.
3. **End-to-end UI journey:** Renders `<App />`, toggles to Demo API mode, loads the sample household, validates invalid hours (`> 24`), navigates through the Impact Dashboard, Benefit Simulator, and Assessment Summary, and asserts rendered totals and disclaimers.

---

## Current Limitations and Future Improvements

### Current Limitations

- **Frontend-only in this branch:** The `backend/` FastAPI service and SQLite persistence described in [`CAREWEAVE.md`](CAREWEAVE.md) are not yet present on `developer-1/frontend`; standalone usage relies on the local Demo API (`mockApi.ts`).
- **Session-only state:** Household inputs and scenarios live in React state and reset on page refresh.
- **Illustrative rates only:** Default hourly rates are demonstration fixtures, not verified regional market quotes.
- **Single currency:** Formatted for `INR` (`₹`) only.

### Planned Improvements

- Implement and integrate the FastAPI backend (`backend/`) with Pydantic validation and `pytest` coverage.
- Add optional SQLite persistence for saving and comparing multiple household assessments.
- Incorporate documented, source-attributed regional care-rate benchmarks.
- Add genuine UI screenshots to this README once captured from a running build.

---

## Contributions

Contributions, bug reports, and design suggestions are welcome.

1. **Report a bug or suggest an improvement:** Open an issue describing the expected vs. actual behaviour, steps to reproduce, or the proposed enhancement.
2. **Create a feature branch:**
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Verify before committing:** Ensure `npm test`, `npm run lint`, and `npm run typecheck` pass in `frontend/`.
4. **Submit a pull request:** Reference any related issue or section of [`CAREWEAVE.md`](CAREWEAVE.md) and summarise what was tested.

---

## Disclaimer

> **CAREWEAVE is an exploratory benefit-design and replacement-cost estimation prototype.**
>
> All cost calculations and benefit scenarios are **hypothetical estimates** based on user-entered or illustrative sample rates. They are **not** verified market quotations, insurance quotes, underwriting decisions, policy offers, or financial, legal, tax, or professional care advice. Furthermore, estimating the practical cost of replacement services does not measure or reduce the human worth of an unpaid caregiver. Real-world insurance or benefit-product design requires actuarial, legal, regulatory, and insurer review.
