# CAREWEAVE — Master Project Specification
**Version:** 1.0  
**Purpose:** Shared source of truth for the two developers and their AI coding agents  
**Project type:** Demonstration prototype for unpaid-caregiver replacement-cost estimation and family-protection benefit design

---

## 0. Read this before doing anything

This document is the authoritative product and engineering context for CareWeave. Both developers and every AI coding agent working on this repository must read it before creating, modifying, or refactoring code.

### Non-negotiable working rules

1. **Do not invent product requirements.** If a requirement is unclear, record the question and choose the smallest safe implementation only when development cannot reasonably wait.
2. **Do not silently change the architecture, API contract, calculation definitions, folder structure, or naming conventions.** Propose changes first and document accepted changes here.
3. **Do not overwrite another developer's work.** Work only in the assigned area and coordinate changes to shared files.
4. **Do not fabricate real-world service rates, insurer rules, premiums, eligibility, policy terms, or regulatory claims.** Use clearly labelled illustrative data unless a reliable source is supplied and recorded.
5. **Do not imply that a person's value can be reduced to money.** The estimate is the practical cost of arranging replacement services, not the worth of a caregiver.
6. **Do not present the prototype as an actual insurance quote, policy, underwriting decision, or financial recommendation.**
7. **Keep the application lightweight.** It must run on an 8 GB RAM laptop without Docker or local AI models.
8. **Prefer understandable, testable code over clever abstractions.** This is a first prototype, not an enterprise platform.
9. **Do not claim a feature is complete unless it runs and has been tested.** Report what was implemented, what was tested, and what remains.
10. **Keep documentation current.** Update this file or the relevant technical document when an agreed decision changes.

### Product naming

The pitch material uses **CareWeave** as the initiative/product name and also uses **CareValue** in the comparison table. For this software prototype, use **CareWeave** consistently in the UI, repository, package names, and documentation. Do not introduce a second product identity called CareValue.

---

# 1. Product overview

## 1.1 The problem

Unpaid caregivers perform essential work such as childcare, eldercare, household work, and practical support. Conventional life-protection conversations are often structured around salary or earned income. A household may therefore fail to account for the cost of replacing care services if the person providing that care is no longer available.

The illustrative pitch story introduces Meera, who provides childcare, eldercare, and household support without receiving a salary. If the family loses her contribution, it may face replacement-care expenses and disruption that salary-based cover does not directly measure.

## 1.2 The idea

CareWeave is a planning and benefit-design prototype that:

- maps the care activities a household relies on;
- records the time and service categories involved;
- estimates the practical cost of arranging replacement care using transparent service-rate assumptions;
- displays daily, monthly, and annual cost views;
- lets a family explore hypothetical benefit amounts and payment structures;
- explains the assumptions and limitations behind every estimate.

The central concept is:

> Conventional cover is often sized by income; CareWeave explores protection sized around the care a family would need to replace.

This is a product-design concept, not an assertion that income-based life insurance always ignores unpaid caregivers.

## 1.3 Prototype outcome

A user should be able to complete this journey:

1. Open the application.
2. Enter basic household information.
3. Add dependants or household members relevant to the care plan.
4. Add caregiving activities and the daily hours associated with each.
5. Review the categories and service-rate assumptions.
6. Generate a replacement-cost estimate.
7. Inspect category-wise and total daily/monthly/annual estimates.
8. Explore hypothetical benefit amounts and payment structures.
9. See how long a hypothetical benefit might cover the estimated replacement-care cost.
10. Review a clear disclaimer explaining that the result is not an insurance quote or approved product.

## 1.4 What the prototype is not

Do not build or claim any of the following:

- an insurer or insurance marketplace;
- an actual life-insurance quotation engine;
- premium calculation;
- underwriting, risk scoring, or eligibility decisions;
- medical, legal, tax, or financial advice;
- an insurer-approved rider;
- guaranteed service availability or guaranteed local prices;
- a claim-processing or policy-issuance system;
- an AI model that decides a person's worth or the value of their care.

The pitch's later phases require expert validation and insurer approval. The prototype represents **Phase 1: care mapper, cost simulator, impact view, and benefit design**.

---

# 2. Users and primary use case

## 2.1 Primary user

A household member exploring the practical cost of replacing unpaid caregiving in their family.

The user may be the caregiver, another adult in the household, or someone helping the family plan. Do not assume that the person entering data is the caregiver.

## 2.2 Secondary audience

A judge, mentor, product expert, or insurer representative evaluating whether the concept is understandable, transparent, and technically feasible.

## 2.3 Main use case

A household records that it relies on a certain number of hours of childcare, eldercare, household work, and support each day. The application estimates replacement-service costs using the configured rates. The household then explores illustrative benefit scenarios.

## 2.4 Tone and language

- Respectful, clear, and non-judgmental.
- Avoid language that treats unpaid care as lesser work.
- Explain calculations in plain language.
- Label estimates and assumptions next to the numbers, not only in a footer.
- Avoid fear-based copy about death or family vulnerability.
- Use neutral sample data. “Meera” may be used as an optional demo household, but do not make the user feel that the example is a real customer.

---

# 3. Scope and feature requirements

## 3.1 Feature A — Household and care mapper

### Household details

Capture only information needed for the demonstration:

- household display name (optional);
- number of dependants;
- optional short notes;
- selected currency, initially INR (₹).

Do not collect identity documents, phone numbers, addresses, bank details, medical records, or other sensitive personal information.

### Care activity fields

Each activity should contain:

- `id`: stable client-generated or server-generated identifier;
- `category`: one of the supported categories;
- `label`: optional human-readable description;
- `hours_per_day`: numeric value;
- `rate_per_hour`: numeric service-rate assumption;
- `rate_source`: illustrative or documented source label;
- `notes`: optional explanatory note.

### Supported categories

Use these canonical category values:

| API value | Display label | Example |
|---|---|---|
| `childcare` | Childcare | Supervision, school support |
| `eldercare` | Eldercare | Companionship, daily assistance |
| `household` | Household | Cleaning, cooking, routine tasks |
| `support` | Practical support | Errands, coordination, transport assistance |

Do not create category values with different spellings in different modules. If additional categories are proposed, update this document and the shared types first.

### Mapper interactions

- Add an activity.
- Edit an activity.
- Remove an activity.
- Select a category.
- Enter hours and a rate.
- Show validation errors beside the relevant fields.
- Display a summary of activities and total recorded hours.
- Allow the user to review rates before calculation.

Validation:
- Hours must be greater than 0 and no more than 24 per activity per day.
- Rate must be greater than or equal to 0.
- Empty labels may use a category-based default.
- Reject non-numeric, infinite, or invalid values.
- Show a friendly message if no activities have been added.
- Avoid assuming that all activities are performed by one person or that activity hours can be summed into a unique 24-hour day. Explain that entries represent replacement-service hours and may overlap.

## 3.2 Feature B — Replacement-cost simulator

For each activity:

`daily_cost = hours_per_day × rate_per_hour`

For a period of `D` days:

`period_cost = daily_cost × D`

Default period assumptions:
- daily: 1 day;
- monthly: 30 days;
- annual: 365 days.

Monthly and annual numbers are simple planning estimates, not calendar-specific invoices. Display the period assumptions in the UI.

Total costs are the sum of the activity costs:

`total_daily_cost = sum(activity_daily_costs)`

`total_monthly_cost = total_daily_cost × 30`

`total_annual_cost = total_daily_cost × 365`

The calculation engine must use decimal-safe currency arithmetic where practical. Avoid binary floating-point rounding errors in displayed currency. Round displayed INR values to whole rupees by default, but preserve adequate precision internally and document the rounding policy.

### Required outputs

- total daily replacement cost;
- total monthly replacement cost;
- total annual replacement cost;
- category-wise daily, monthly, and annual breakdown;
- activity-wise breakdown;
- number of activities included;
- assumptions and rate-source labels.

### Illustrative rates

The application may include a small sample dataset so the demo works immediately. It must be labelled **Illustrative sample rates — not verified quotations**. Do not claim these are Kolkata, West Bengal, or India-wide market rates unless the team has verified and documented sources.

Suggested starter values for demonstration only:

| Category | Illustrative hourly rate |
|---|---:|
| Childcare | ₹100 |
| Eldercare | ₹150 |
| Household | ₹80 |
| Practical support | ₹100 |

The user must be able to edit rates. Keep sample data in one configuration or seed file, not scattered as hard-coded values across UI components.

### Worked example — use these values to test the calculation

- Childcare: 4 hours/day × ₹100/hour = ₹400/day.
- Eldercare: 3 hours/day × ₹150/hour = ₹450/day.
- Household: 3 hours/day × ₹80/hour = ₹240/day.

Expected total:
- daily: ₹1,090;
- monthly (30 days): ₹32,700;
- annual (365 days): ₹397,850.

The category monthly breakdown is:
- childcare: ₹12,000;
- eldercare: ₹13,500;
- household: ₹7,200.

The category annual breakdown is:
- childcare: ₹146,000;
- eldercare: ₹164,250;
- household: ₹87,600.

These are arithmetic test fixtures, not market-price claims.

## 3.3 Feature C — Impact dashboard

Present the calculation results in a visually understandable way.

Required content:
- total daily replacement cost;
- total monthly replacement cost;
- total annual replacement cost;
- category breakdown;
- activity breakdown;
- care hours recorded;
- assumptions and rate source.

Recommended visual elements:
- summary metric cards;
- category bar chart or donut chart;
- activity table;
- short explanatory paragraph;
- a clear “Edit care plan” action.

Charts must use real values returned by the calculation engine. Do not create decorative charts with invented values.

The dashboard must handle:
- empty data;
- one category;
- many activities;
- long labels;
- zero-cost activities;
- loading and API error states.

## 3.4 Feature D — Benefit design simulator

The simulator is for exploring hypothetical structures, not issuing insurance recommendations.

### Inputs

- hypothetical benefit amount (INR);
- optional payment style:
  - `lump_sum`: one-time amount;
  - `monthly_support`: a fixed monthly support amount;
- for monthly support, a user-entered monthly amount or a clearly defined percentage of the hypothetical benefit, depending on the chosen UI design.

Keep the first version simple. The user should be able to choose a hypothetical lump-sum amount and see the equivalent number of months of estimated care costs. A second view may compare fixed monthly support.

### Core calculation

For lump-sum coverage duration:

`coverage_months = hypothetical_benefit_amount / estimated_monthly_replacement_cost`

If monthly replacement cost is zero, return a safe `null` or “not calculable” result rather than dividing by zero.

For a fixed monthly support scenario:

`months_supported = hypothetical_benefit_amount / monthly_support_amount`

If the user chooses monthly support equal to the estimated replacement cost, this simplifies to the same duration formula above.

### Required scenario comparisons

Allow the user to compare at least three illustrative benefit amounts, for example:
- ₹3,00,000;
- ₹5,00,000;
- ₹10,00,000.

These are example scenario values only. They must not be labelled as recommended, suitable, approved, or available insurance cover.

### Display

- hypothetical benefit amount;
- estimated monthly replacement cost;
- estimated number of months of care-cost coverage;
- optional remaining amount after a selected number of months;
- assumptions and caveats.

Do not calculate premiums. Do not infer eligibility or suggest a policy is suitable.

## 3.5 Feature E — Explanation and safeguards

Every result view must make it clear that:
- service rates are user-provided or illustrative unless documented otherwise;
- costs are estimates, not guaranteed prices;
- the calculation measures the estimated cost of replacement services, not the worth of a caregiver;
- benefit scenarios are hypothetical;
- the prototype does not issue insurance policies, premiums, eligibility decisions, or financial advice;
- real product design requires expert validation, underwriting review, legal/regulatory review, and insurer approval.

---

# 4. User journey and screens

Build the simplest complete journey before adding decorative features.

## Screen 1 — Landing / introduction

Purpose:
- explain CareWeave in one or two sentences;
- state that it helps estimate replacement-care costs;
- provide a clear “Start household assessment” action;
- display a concise prototype disclaimer.

## Screen 2 — Household setup

Purpose:
- capture household display name (optional);
- capture dependant count;
- proceed to care mapping.

## Screen 3 — Care mapper

Purpose:
- add, edit, and remove care activities;
- choose category;
- enter hours/day;
- enter or confirm hourly replacement rate;
- display a live list of activities and validation feedback.

## Screen 4 — Cost estimate / impact dashboard

Purpose:
- request calculation from backend;
- display daily/monthly/annual estimates;
- show category breakdown and chart;
- explain period assumptions and rate provenance;
- allow returning to edit the care plan.

## Screen 5 — Benefit design simulator

Purpose:
- enter/select hypothetical benefit amount;
- compare scenarios;
- display estimated months of replacement-care costs covered;
- show limitations clearly.

## Screen 6 — Summary

Purpose:
- show household care profile;
- show estimated costs;
- show selected hypothetical scenario;
- provide a clear disclaimer;
- optionally support print-friendly presentation. PDF export is not required for the first prototype.

Navigation can be a simple stepper. Avoid unnecessary login, authentication, account management, admin panels, or multi-user collaboration.

---

# 5. System architecture

## 5.1 High-level architecture

```text
Browser
  |
  v
React + Vite + TypeScript + Tailwind
  |
  | REST / JSON
  v
FastAPI
  |
  +---- Care calculation service
  |
  +---- Benefit scenario service
  |
  +---- Rate configuration / seed data
  |
  +---- SQLite (optional persistence for prototype)
```

### Architecture principles

- Keep frontend and backend separate.
- Frontend owns presentation, navigation, form interaction, and visualizations.
- Backend owns authoritative calculations and input validation.
- Shared request/response schemas are documented and tested.
- Do not duplicate calculation formulas in React. Frontend may show a preview only if clearly labelled; the authoritative result comes from the backend.
- Keep business logic out of FastAPI route handlers. Route handlers should validate, call a service, and return a response.
- SQLite persistence is useful for saving demo assessments, but do not overbuild a complex data layer. The first version can calculate from submitted JSON without requiring user accounts.
- No Docker requirement.

## 5.2 Suggested repository layout

```text
careweave/
├── CAREWEAVE.md
├── README.md
├── .gitignore
├── .env.example
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── features/
│   │   │   ├── household/
│   │   │   ├── care-mapper/
│   │   │   ├── impact-dashboard/
│   │   │   └── benefit-simulator/
│   │   ├── services/
│   │   ├── types/
│   │   ├── hooks/
│   │   └── styles/
│   └── ...
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── data/
│   │   ├── db/
│   │   └── core/
│   └── tests/
└── docs/
    ├── API_CONTRACT.md
    ├── CALCULATION_METHODOLOGY.md
    └── decisions/
```

The exact structure may be refined, but keep the frontend/backend boundary and shared contracts clear.

---

# 6. Shared API contract

The API contract is the integration boundary between Developer 1 and Developer 2. Do not change field names independently.

Base URL in local development: `http://localhost:8000`

Suggested API prefix: `/api/v1`

## 6.1 Health endpoint

`GET /health`

Response:

```json
{
  "status": "ok",
  "service": "careweave-api"
}
```

## 6.2 Get sample rates

`GET /api/v1/rates`

Response:

```json
{
  "currency": "INR",
  "rate_basis": "illustrative_sample",
  "disclaimer": "Illustrative sample rates; not verified market quotations.",
  "rates": [
    {
      "category": "childcare",
      "label": "Childcare",
      "rate_per_hour": 100
    },
    {
      "category": "eldercare",
      "label": "Eldercare",
      "rate_per_hour": 150
    },
    {
      "category": "household",
      "label": "Household",
      "rate_per_hour": 80
    },
    {
      "category": "support",
      "label": "Practical support",
      "rate_per_hour": 100
    }
  ]
}
```

## 6.3 Calculate replacement costs

`POST /api/v1/calculate`

Request:

```json
{
  "household": {
    "display_name": "Sample household",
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
    },
    {
      "id": "activity-2",
      "category": "eldercare",
      "label": "Daily assistance",
      "hours_per_day": 3,
      "rate_per_hour": 150,
      "rate_source": "illustrative_sample"
    },
    {
      "id": "activity-3",
      "category": "household",
      "label": "Household tasks",
      "hours_per_day": 3,
      "rate_per_hour": 80,
      "rate_source": "illustrative_sample"
    }
  ]
}
```

Response:

```json
{
  "currency": "INR",
  "period_assumptions": {
    "monthly_days": 30,
    "annual_days": 365
  },
  "totals": {
    "daily": 1090,
    "monthly": 32700,
    "annual": 397850
  },
  "category_breakdown": [
    {
      "category": "childcare",
      "label": "Childcare",
      "daily": 400,
      "monthly": 12000,
      "annual": 146000
    },
    {
      "category": "eldercare",
      "label": "Eldercare",
      "daily": 450,
      "monthly": 13500,
      "annual": 164250
    },
    {
      "category": "household",
      "label": "Household",
      "daily": 240,
      "monthly": 7200,
      "annual": 87600
    }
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
  "total_hours_per_day": 10,
  "activity_count": 3,
  "disclaimer": "Estimates are based on entered or illustrative replacement-service rates. They are not verified quotations."
}
```

The example response abbreviates the activity breakdown to one item for readability. The actual API must return one item for every submitted activity.

## 6.4 Benefit scenario endpoint

`POST /api/v1/benefit-scenarios`

Request:

```json
{
  "estimated_monthly_replacement_cost": 32700,
  "benefit_amount": 500000,
  "payment_style": "lump_sum"
}
```

Response:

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

`estimated_coverage_months` should be rounded for display, while the backend should preserve sufficient precision for calculations. If monthly cost is zero, return `null` and a clear explanation.

## 6.5 Error response shape

Use a consistent JSON error response. FastAPI's standard validation response is acceptable initially, but the frontend should handle it safely.

Suggested application error:

```json
{
  "detail": "hours_per_day must be greater than 0 and no more than 24."
}
```

## 6.6 API coordination rules

- Developer 2 owns backend implementation and API schema.
- Developer 1 consumes the exact contract above.
- If a field needs to change, discuss it and update this file before merging.
- Use TypeScript interfaces matching the API response.
- Use Pydantic models for backend validation.
- Include a small API contract test or example request so integration can be checked quickly.
- Enable CORS for the local Vite development origin only, such as `http://localhost:5173`.

---

# 7. Data model

A minimal first version can use these logical entities:

## Household

- `id`
- `display_name`
- `dependants`
- `created_at`

## CareActivity

- `id`
- `household_id` (if persisted)
- `category`
- `label`
- `hours_per_day`
- `rate_per_hour`
- `rate_source`
- `notes`

## Assessment

- `id`
- `household_id`
- `created_at`
- `currency`
- `monthly_days_assumption`
- `annual_days_assumption`
- calculated totals or a reproducible snapshot of submitted activities

## BenefitScenario

- `id`
- `assessment_id` (optional)
- `benefit_amount`
- `payment_style`
- `created_at`

Persistence is optional for the first functional demo. Do not build authentication just to use these entities. If data is stored, make it clear to the user and avoid storing unnecessary personal information.

---

# 8. Frontend requirements and design direction

## 8.1 Visual direction

The pitch deck uses a distinctive palette:
- deep purple;
- magenta / raspberry;
- teal;
- warm yellow accents;
- pale neutral background.

Use these as inspiration, but prioritize readability and consistency. The UI should feel like a polished financial-planning dashboard, not a generic admin template.

Suggested visual characteristics:
- clean layout with clear hierarchy;
- generous whitespace;
- readable typography;
- clear step indicator;
- metric cards for estimates;
- simple charts;
- accessible contrast;
- responsive design for laptop and mobile widths;
- restrained animations, not distracting motion.

Do not reproduce the pitch slides as a static page. Build a real interactive application.

## 8.2 Accessibility and usability

- Use semantic HTML.
- Every input must have a visible label.
- Do not rely on color alone to communicate errors or categories.
- Ensure keyboard navigation works.
- Provide clear focus states.
- Use readable text sizes.
- Make buttons' labels describe their actions.
- Format currency consistently using INR.
- Show loading states while API requests run.
- Provide recoverable error messages.

## 8.3 Frontend state

Keep household form data and activities in a predictable state structure. Avoid adding a large state-management library unless there is a demonstrated need. React state and context are sufficient for the prototype.

Do not store secrets in frontend environment variables. Only expose non-secret configuration such as API base URL.

---

# 9. Backend requirements

## 9.1 Responsibilities

- validate incoming request data;
- expose health and rate endpoints;
- calculate replacement costs;
- calculate hypothetical benefit coverage;
- return consistent response structures;
- provide clear validation errors;
- maintain sample rates in one location;
- include automated tests.

## 9.2 Code quality

- Use Python type hints.
- Use Pydantic request/response schemas.
- Keep calculation functions pure where possible.
- Keep route handlers small.
- Avoid unnecessary dependencies.
- Use clear names and docstrings for non-obvious logic.
- Do not place all backend logic in `main.py`.

## 9.3 Calculation edge cases

Test:
- no activities;
- one activity;
- multiple activities;
- zero rate;
- negative rate;
- zero hours;
- negative hours;
- hours above 24;
- unknown category;
- very large values;
- zero monthly replacement cost in benefit simulator;
- zero or negative benefit amount;
- rounding and currency formatting.

---

# 10. Testing and acceptance criteria

The prototype is considered ready for demonstration only when all critical criteria below pass.

## 10.1 Care mapper

- User can add, edit, and delete activities.
- All four categories are available.
- Hours and rates are validated.
- User can review all entered activities.
- Empty state is understandable.

## 10.2 Cost simulator

- Backend calculates each activity correctly.
- Category totals are correct.
- Overall totals are correct.
- Monthly uses 30 days and annual uses 365 days.
- The worked example in this document produces ₹1,090/day, ₹32,700/month, and ₹397,850/year.
- The source/assumption label is visible.

## 10.3 Impact dashboard

- Displays values returned by the API.
- Category chart agrees with the table and total.
- Empty, loading, and error states work.
- Editing activities and recalculating refreshes the results.

## 10.4 Benefit simulator

- User can enter a hypothetical amount.
- Coverage duration is calculated correctly.
- Zero-cost edge case is safe.
- No premium or eligibility claims appear.
- Hypothetical status is visible.

## 10.5 Integration

- Frontend can reach the backend locally.
- CORS is configured for the development origin.
- API request and response field names match.
- Both developers can run the app using documented commands.
- No secrets or private user data are committed.

## 10.6 Demo quality

- A first-time user can understand what the product does.
- A complete demo can be performed without manually editing the database.
- The sample household can be loaded or entered quickly.
- No dead buttons or placeholder screens remain in the main journey.
- The disclaimer is visible at relevant decision points.

---

# 11. Local development setup

## 11.1 Prerequisites

- Git
- Node.js LTS and npm
- Python 3.11+ (or a compatible version agreed by the team)
- VS Code or another lightweight editor
- Modern browser

Do not require Docker.

## 11.2 Frontend setup

From repository root:

```bash
cd frontend
npm install
npm run dev
```

Expected local address: `http://localhost:5173`

## 11.3 Backend setup

From repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

Linux/macOS:

```bash
source .venv/bin/activate
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies and run:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Expected API address: `http://localhost:8000`  
Interactive API docs: `http://localhost:8000/docs`

If the team chooses a different entrypoint, update the README and this section together.

## 11.4 Environment configuration

Use `.env.example` for non-secret configuration documentation. Never commit real secrets. The prototype should not need API keys or paid third-party services.

Suggested frontend variable:

```text
VITE_API_BASE_URL=http://localhost:8000
```

---

# 12. Two-developer responsibility split

The split is designed around the available machines and module ownership.

## Developer 1 — 8 GB RAM
**Role: Frontend and user-experience engineer**

Owns:
1. React + Vite + TypeScript project setup.
2. Design system and shared UI components.
3. Landing and household setup screens.
4. Care Mapper: add/edit/delete activities and form validation.
5. Impact Dashboard: metric cards, tables, charts, and explanatory text.
6. Benefit Simulator interface.
7. Frontend API client and integration.
8. Loading, empty, and error states.
9. Responsive layout and accessibility.
10. Frontend testing and demo polish.

Suggested branch: `developer-1/frontend`

Keep the workflow light:
- use Vite development server;
- avoid Docker and local AI models;
- use mock JSON while the backend is being built;
- run only the browser and required development tools;
- avoid unnecessary background processes.

## Developer 2 — 16 GB RAM
**Role: Backend and calculation-engine engineer**

Owns:
1. FastAPI project setup.
2. Pydantic schemas and shared API contract.
3. Sample-rate configuration.
4. Replacement-cost calculation service.
5. Category and activity breakdown logic.
6. Benefit scenario calculation service.
7. SQLite integration if persistence is included.
8. API routes and CORS.
9. Backend tests and validation.
10. Integration support and API documentation.

Suggested branch: `developer-2/backend`

The 16 GB machine can run the backend, tests, and browser together more comfortably. It does not need Docker or local AI models either.

## Shared responsibilities

Both developers must:
- review the API contract;
- review one another's pull requests;
- test the full journey;
- keep the README and project specification accurate;
- validate sample calculations;
- prepare the final demonstration.

The division is intentionally by module, not by a rigid “one person only writes code” rule. Both developers should understand the entire product.

---

# 13. Suggested 7-day execution plan

| Day | Developer 1 | Developer 2 | Shared checkpoint |
|---|---|---|---|
| 1 | Frontend scaffold, layout, types | Backend scaffold, schemas, calculation design | Agree API contract |
| 2 | Household setup and care mapper | Cost engine and unit tests | Validate sample arithmetic |
| 3 | Mapper completion, mock API integration | Calculate endpoint and rate endpoint | First API integration |
| 4 | Impact dashboard and charts | Benefit scenario engine and endpoint | End-to-end cost flow |
| 5 | Benefit simulator UI | Backend edge cases and documentation | End-to-end benefit flow |
| 6 | Responsive polish and frontend tests | Integration tests and bug fixes | Full demo rehearsal |
| 7 | Final UX and demo data | Final backend validation | Freeze scope and prepare presentation |

Do not spend the first two days polishing gradients or animations. A complete, correct journey is more valuable than a beautiful incomplete dashboard.

---

# 14. Git and AI-agent collaboration protocol

## 14.1 Branch rules

- `main`: stable, demo-ready code.
- `integration`: shared integration branch.
- `developer-1/frontend`: Developer 1's work.
- `developer-2/backend`: Developer 2's work.

Each developer commits to their own branch. Merge through pull requests or reviewed merges. Do not force-push shared branches or rewrite another developer's commits.

## 14.2 File ownership

| Area | Primary owner |
|---|---|
| `frontend/**` | Developer 1 |
| `backend/**` | Developer 2 |
| `CAREWEAVE.md` | Shared; changes must be agreed |
| `docs/API_CONTRACT.md` | Developer 2, reviewed by Developer 1 |
| Root `README.md` | Shared |
| Shared API types | Agree before changing |

If an AI agent needs to modify a file outside its developer's ownership, it must explain why and ask for coordination rather than silently changing it.

## 14.3 AI coding workflow

At the beginning of each coding session, instruct the AI agent to:

1. Read `CAREWEAVE.md` fully.
2. Inspect the current repository and Git status.
3. Read the existing code before proposing changes.
4. Identify its assigned ownership.
5. State a short implementation plan.
6. Make small, reviewable changes.
7. Run relevant tests or checks.
8. Report changed files, commands run, test results, and remaining issues.

Do not ask an agent to “build the entire app” in one enormous operation. Use the master prompts in this document, then issue smaller task prompts.

## 14.4 Avoiding AI-generated integration problems

- Never let both agents independently define API field names.
- Do not let both agents edit the same shared file at the same time.
- Do not accept generated code without reading the diff.
- Do not let an agent remove tests just to make a build pass.
- Do not accept fake data presented as live or verified.
- Do not add dependencies without a reason.
- Keep a short `docs/decisions/` record for meaningful architecture changes.
- Commit working milestones before large refactors.

## 14.5 Useful task-prompt format

Use this structure for follow-up prompts:

```text
Read CAREWEAVE.md first.

Your assigned ownership is: [specific module].

Task:
[one clearly bounded feature]

Constraints:
- Follow the existing architecture and API contract.
- Do not modify files owned by the other developer unless necessary and agreed.
- Do not add unnecessary dependencies.
- Preserve existing working features.
- Add or update tests.

Before coding:
- Inspect the current implementation.
- Tell me which files you plan to change.

After coding:
- Run relevant checks.
- Summarize files changed.
- Report exact commands and results.
- List anything incomplete.
```

---

# 15. Master prompt — Developer 1 (Frontend)

Copy the following prompt into OpenCode CLI, Antigravity CLI, or the AI coding tool being used by Developer 1.

```text
You are the lead frontend engineer for CareWeave, a prototype for mapping unpaid household caregiving, estimating replacement-care costs, and exploring hypothetical family-protection benefit scenarios.

MANDATORY CONTEXT:
1. Read the complete CAREWEAVE.md file in the repository root before coding.
2. Treat CAREWEAVE.md as the authoritative product and technical specification.
3. Inspect the current repository, Git status, and existing implementation before changing anything.
4. You own the frontend. Your primary ownership is frontend/**. Do not independently rewrite backend code, API contracts, shared product requirements, or files owned by the backend developer.
5. If the API is not ready, use a clearly separated mock API adapter that matches the exact contract in CAREWEAVE.md. Do not invent a different request or response format.
6. Do not make up market prices, insurance premiums, eligibility, insurer approval, or real policy terms.

YOUR ROLE:
Act as a senior frontend engineer, product-minded UI/UX engineer, and careful reviewer. Build a polished, responsive, accessible application that demonstrates the complete CareWeave user journey.

TECHNOLOGY:
- React
- Vite
- TypeScript
- Tailwind CSS
- Recharts
- Lightweight React state/context where needed
- REST API using fetch or a small existing HTTP client

PRODUCT JOURNEY TO IMPLEMENT:
1. Landing/introduction screen explaining CareWeave.
2. Household setup with optional display name and dependant count.
3. Care Mapper supporting childcare, eldercare, household, and practical support.
4. Add/edit/delete care activities with hours per day and hourly replacement rate.
5. Cost/impact dashboard showing backend-provided daily, monthly, annual, category-wise, and activity-wise estimates.
6. Benefit Design Simulator for hypothetical lump-sum and/or monthly-support scenarios, following the specification.
7. Summary screen with visible assumptions and disclaimers.

DESIGN:
Use the CareWeave pitch palette as inspiration: deep purple, magenta/raspberry, teal, warm yellow accents, and pale neutral backgrounds. Create a coherent visual system with reusable components, consistent spacing, typography, accessible contrast, clear focus states, and responsive layouts. The result should feel like a polished family-protection planning product, not a generic admin dashboard.

CORE ENGINEERING REQUIREMENTS:
- Use TypeScript types that match the API contract in CAREWEAVE.md.
- Keep API calls in a service layer, not scattered through components.
- Keep components modular and readable.
- Build reusable inputs, buttons, cards, badges, dialogs or confirmation patterns only where useful.
- Include loading, empty, validation, success, and API error states.
- Ensure every visible button works.
- Format INR currency consistently.
- Use real API results for charts and totals; do not invent chart values.
- Explain rate assumptions near relevant estimates.
- Do not calculate the authoritative replacement cost independently in the frontend.
- Avoid unnecessary state libraries and dependencies.
- Do not add authentication, payment flows, or unrelated features.

CARE MAPPER RULES:
- Canonical category values: childcare, eldercare, household, support.
- Each activity has an ID, category, optional label, hours_per_day, rate_per_hour, and rate_source.
- Hours must be greater than 0 and no more than 24 per activity per day.
- Rate must be non-negative.
- Allow activities to be edited and removed.
- Do not assume that activity hours cannot overlap.
- Make it clear that rates are user-entered or illustrative unless a verified source is provided.

DASHBOARD RULES:
- Display total daily, monthly, and annual cost from the backend.
- Display category and activity breakdowns.
- Monthly assumption is 30 days; annual assumption is 365 days.
- Ensure chart totals and table totals agree.
- Provide a clear way to edit the care plan and recalculate.

BENEFIT SIMULATOR RULES:
- Only hypothetical benefit amounts and scenarios.
- Show estimated coverage months based on monthly replacement cost.
- Do not show premiums, policy eligibility, approval, or recommendations.
- Handle zero monthly cost safely.
- Keep disclaimers visible.

SAFETY AND PRODUCT DISCLAIMERS:
The app must explain that replacement-cost estimates are not the worth of a caregiver. They are estimates of the practical cost of arranging replacement services. The prototype is not an insurer, insurance quote, underwriting decision, policy, or financial recommendation. Do not use frightening or manipulative copy.

WORK PLAN:
Phase 1: Inspect repository and report its current state.
Phase 2: Propose the frontend file structure and implementation plan.
Phase 3: Build the app shell, navigation, design tokens, and reusable components.
Phase 4: Build household setup and Care Mapper.
Phase 5: Build API client and integrate the cost endpoint.
Phase 6: Build dashboard and charts.
Phase 7: Build benefit simulator and summary.
Phase 8: Test responsive behavior, validation, loading/error states, and the full user journey.

COLLABORATION:
- Work on the developer-1/frontend branch.
- Do not change the backend API contract without agreement.
- If backend endpoints are unavailable, use a mock adapter with the exact documented schema.
- Do not edit another developer's files without explaining the need and coordinating.
- Preserve existing work and inspect diffs before committing.

QUALITY GATE:
Before declaring completion:
- Run the available lint, type-check, and build commands.
- Fix errors caused by your changes.
- Test the complete flow with the sample values in CAREWEAVE.md.
- Confirm that ₹1,090/day, ₹32,700/month, and ₹397,850/year are displayed for the documented sample activities when the backend returns those values.
- Check empty, invalid, loading, and API failure states.
- Confirm no dead buttons or misleading insurance claims remain.

At the end, provide:
1. Summary of implemented features.
2. List of files created or changed.
3. Commands run and their exact results.
4. Screens or flows that are ready.
5. Known issues and incomplete work.
6. Any API or shared-contract questions that need the backend developer.

Do not claim tests passed unless you actually ran them. Begin by reading CAREWEAVE.md and inspecting the repository. Do not start by generating the entire application blindly.
```

---

# 16. Master prompt — Developer 2 (Backend)

Copy the following prompt into OpenCode CLI, Antigravity CLI, or the AI coding tool being used by Developer 2.

```text
You are the lead backend engineer for CareWeave, a prototype for mapping unpaid household caregiving, estimating replacement-care costs, and exploring hypothetical family-protection benefit scenarios.

MANDATORY CONTEXT:
1. Read the complete CAREWEAVE.md file in the repository root before coding.
2. Treat CAREWEAVE.md as the authoritative product and technical specification.
3. Inspect the current repository, Git status, and existing implementation before changing anything.
4. You own the backend. Your primary ownership is backend/**. Do not independently rewrite frontend code, API contracts, shared product requirements, or files owned by the frontend developer.
5. The frontend developer depends on your exact API schemas. Do not rename fields or change response shapes without coordination and an update to the shared specification.
6. Do not fabricate local market rates, premiums, insurer rules, eligibility, regulatory claims, or approved product terms.

YOUR ROLE:
Act as a senior Python backend engineer and calculation-system designer. Build a small, reliable, testable FastAPI backend that exposes transparent replacement-cost calculations and hypothetical benefit scenarios.

TECHNOLOGY:
- Python 3.11+
- FastAPI
- Pydantic
- SQLite only if persistence is needed for the agreed prototype scope
- Pytest
- Uvicorn
- No Docker requirement
- No local AI/ML models

PRIMARY RESPONSIBILITIES:
1. FastAPI application setup.
2. Pydantic request and response schemas.
3. Health endpoint.
4. Sample-rate endpoint.
5. Replacement-cost calculation service.
6. Category-wise and activity-wise breakdowns.
7. Hypothetical benefit scenario service.
8. API routes and CORS for local frontend development.
9. Validation, error handling, and automated tests.
10. API documentation and integration support.

REQUIRED ENDPOINTS:
- GET /health
- GET /api/v1/rates
- POST /api/v1/calculate
- POST /api/v1/benefit-scenarios

Follow the exact request and response examples in CAREWEAVE.md. Treat those schemas as the integration contract.

CALCULATION RULES:
For each activity:
daily_cost = hours_per_day * rate_per_hour

For each activity:
monthly_cost = daily_cost * 30
annual_cost = daily_cost * 365

Totals are sums of the activity-level values.

Use the following documented sample fixture:
- Childcare: 4 hours/day × ₹100/hour = ₹400/day.
- Eldercare: 3 hours/day × ₹150/hour = ₹450/day.
- Household: 3 hours/day × ₹80/hour = ₹240/day.

Expected totals:
- ₹1,090/day.
- ₹32,700/month using 30 days.
- ₹397,850/year using 365 days.

Category totals:
- Childcare: ₹400/day, ₹12,000/month, ₹146,000/year.
- Eldercare: ₹450/day, ₹13,500/month, ₹164,250/year.
- Household: ₹240/day, ₹7,200/month, ₹87,600/year.

Do not use the incorrect total of ₹1,050/day or ₹31,500/month. The correct arithmetic is ₹1,090/day and ₹32,700/month.

RATE DATA:
Keep sample rates in one configuration or seed-data location. Starter rates are illustrative only:
- childcare: ₹100/hour;
- eldercare: ₹150/hour;
- household: ₹80/hour;
- support: ₹100/hour.

Return a clear rate-basis field and disclaimer. Never claim these rates are verified Kolkata or India market rates unless the team supplies and documents trustworthy sources. Allow request-level rates so the user can edit the assumptions.

BENEFIT SCENARIO:
For a hypothetical lump-sum benefit:
coverage_months = benefit_amount / estimated_monthly_replacement_cost

If monthly replacement cost is zero, return null coverage and a clear explanatory message. Validate benefit amount as positive. Do not calculate premiums, eligibility, suitability, or insurer approval. All outputs must be labelled illustrative.

VALIDATION:
- hours_per_day must be > 0 and <= 24.
- rate_per_hour must be >= 0.
- reject negative, infinite, NaN, or malformed numeric values.
- validate supported categories.
- validate positive benefit amounts.
- handle empty activity arrays deliberately and consistently.
- prevent division by zero.
- use Pydantic models and clear error messages.

MONEY AND PRECISION:
Use Decimal or another explicit decimal-safe approach for currency calculations where practical. Avoid binary floating-point accumulation errors. Define and document rounding behavior. Preserve enough precision internally; round displayed INR values consistently. Make JSON serialization reliable and test it.

ARCHITECTURE:
- Keep route handlers thin.
- Put calculation logic in services.
- Keep schemas in a dedicated module.
- Keep sample rate data centralized.
- Use type hints.
- Avoid unnecessary dependencies and abstractions.
- Keep the backend easy to run on a normal student laptop.
- Do not build authentication or a complex database unless a real feature requires it.

TESTS:
Write pytest tests for:
1. Documented sample calculation.
2. Category breakdown.
3. Multiple activities in one category.
4. Zero rate.
5. Invalid negative rate.
6. Zero and negative hours.
7. Hours greater than 24.
8. Unknown category.
9. Empty activities.
10. Large numeric values.
11. Benefit coverage calculation.
12. Zero monthly cost.
13. Invalid benefit amount.
14. API health and endpoint response shape.

WORK PLAN:
Phase 1: Inspect repository and report current state.
Phase 2: Confirm schemas and API contract against CAREWEAVE.md.
Phase 3: Create FastAPI app and health endpoint.
Phase 4: Implement centralized rate data and rate endpoint.
Phase 5: Implement and test pure replacement-cost service.
Phase 6: Implement calculate endpoint and response breakdowns.
Phase 7: Implement benefit scenario service and endpoint.
Phase 8: Configure CORS and run integration checks.
Phase 9: Document setup, endpoints, assumptions, and tests.

COLLABORATION:
- Work on the developer-2/backend branch.
- Treat CAREWEAVE.md as the shared contract.
- Coordinate any schema changes with Developer 1 before implementing them.
- Do not modify frontend files.
- Do not overwrite shared files or the other developer's work.
- If the frontend needs a mock response, provide an exact JSON example matching your endpoint.
- Keep API documentation synchronized with the actual implementation.

QUALITY GATE:
Before declaring completion:
- Run pytest.
- Run the app with Uvicorn.
- Verify /health.
- Verify /api/v1/rates.
- Send the documented sample request to /api/v1/calculate and check the exact totals.
- Verify /api/v1/benefit-scenarios.
- Check validation and zero-cost behavior.
- Confirm CORS works for the local Vite origin.
- Confirm no premium, eligibility, or policy-approval calculation exists.

At the end, provide:
1. Summary of implemented endpoints and services.
2. List of files created or changed.
3. Commands run and their exact results.
4. Test coverage and results.
5. Example curl requests and responses.
6. Known issues and incomplete work.
7. Any frontend or shared-contract questions.

Do not claim tests passed unless you actually ran them. Begin by reading CAREWEAVE.md and inspecting the repository. Do not generate the entire backend blindly.
```

---

# 17. Final pre-demo checklist

## Product
- [ ] CareWeave name is consistent.
- [ ] User can complete the full care-mapping journey.
- [ ] All four care categories work.
- [ ] Rates are visibly labelled as illustrative or user-provided.
- [ ] Cost totals and category breakdowns are mathematically correct.
- [ ] Benefit scenarios are clearly hypothetical.
- [ ] Disclaimers are visible and understandable.

## Engineering
- [ ] Frontend and backend run independently.
- [ ] API contract matches on both sides.
- [ ] Validation works on both frontend and backend.
- [ ] Backend tests pass.
- [ ] Frontend build and type checks pass.
- [ ] No secrets are committed.
- [ ] No unnecessary heavy services are required.
- [ ] README setup instructions work on both developers' laptops.

## Demonstration
- [ ] A sample household is ready.
- [ ] The sample calculation matches this document.
- [ ] The dashboard chart agrees with the totals.
- [ ] At least three benefit scenarios can be compared.
- [ ] The team can explain the calculation methodology.
- [ ] The team can explain what is illustrative and what would need expert validation.

---

# 18. Definition of done

CareWeave v1 prototype is done when a user can enter a household's care activities, receive a transparent and mathematically correct replacement-cost estimate, explore hypothetical benefit coverage, and understand the limitations of the estimate — all through a working, integrated interface.

**The goal is not to build a real insurance product in one week. The goal is to build a credible, technically sound demonstration of how unpaid caregiving can become visible in family-protection planning.**
