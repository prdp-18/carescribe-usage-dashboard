# Carescribe Usage Dashboard

A modern React + Vite dashboard for tracking Gemini token usage, costs, and analytics per organization.

## Features

- **Organization-Specific Login**: Each organization has their own login credentials
- **Usage Dashboard**: 
  - Summary cards with key metrics
  - Daily token usage graphs
  - Daily cost graphs (USD/INR)
  - Model breakdown charts (pie charts)
  - Doctor usage table with search and pagination
- **Filters**:
  - Month range selector
  - Custom date range selector
  - Model filter (Pro/Flash/Flash Lite/All)

## Tech Stack

- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **UI Library**: Material UI (MUI)
- **Charts**: Recharts
- **Date Handling**: date-fns
- **Routing**: React Router

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional):
```env
VITE_API_BASE_URL=http://0.0.0.0:8083/billing
VITE_USE_MOCK_DATA=true
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Login Credentials (Mock)

- **Org ID**: `org-001`, **Password**: `apollo123`
- **Org ID**: `org-002`, **Password**: `fortis123`
- **Org ID**: `org-003`, **Password**: `max123`
- **Org ID**: `org-004`, **Password**: `manipal123`
- **Org ID**: `org-005`, **Password**: `aiims123`

### Mock Data

By default, the app uses mock data for development. To switch to real API:

1. Set `VITE_USE_MOCK_DATA=false` in `.env`
2. Ensure `VITE_API_BASE_URL` points to your backend API

## Project Structure

```
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar.tsx
│   │   ├── StatCard.tsx
│   │   ├── UsageGraph.tsx
│   │   ├── ModelBreakdownChart.tsx
│   │   └── DoctorTable.tsx
│   ├── contexts/            # React contexts
│   │   └── AuthContext.tsx
│   ├── pages/               # Page components
│   │   ├── LoginPage.tsx
│   │   └── DashboardPage.tsx
│   ├── services/           # API and utility services
│   │   ├── api.ts
│   │   └── costCalculator.ts
│   ├── types/              # TypeScript types
│   │   └── BillingTypes.ts
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── index.html
├── vite.config.ts
└── package.json
```

## API Endpoints

The dashboard consumes the following backend endpoints:

1. `GET /org-token-stats/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM` - Organization monthly usage
2. `GET /org-daily-token-usage/{org_id}?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD` - Organization daily usage
3. `GET /org-doctors-token-usage/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM` - Doctor monthly usage
4. `GET /org-doctors-daily-usage/{org_id}?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD` - Doctor daily usage

## Cost Calculation

The dashboard calculates costs based on Gemini 2.5 pricing:

- **Gemini 2.5 PRO**: $3.50/1M input, $10.50/1M output
- **Gemini 2.5 FLASH**: $0.35/1M input, $1.05/1M output
- **Gemini 2.5 FLASH LITE**: $0.10/1M input, $0.20/1M output

INR conversion rate: 1 USD = 85 INR

## Building for Production

```bash
npm run build
npm run preview
```

## Deployment

### Deploy to GCP Cloud Run

1. Build the Docker image:
```bash
docker build -t carescribe-dashboard .
```

2. Tag and push to GCP Container Registry:
```bash
docker tag carescribe-dashboard gcr.io/[PROJECT-ID]/carescribe-dashboard
docker push gcr.io/[PROJECT-ID]/carescribe-dashboard
```

3. Deploy to Cloud Run:
```bash
gcloud run deploy carescribe-dashboard \
  --image gcr.io/[PROJECT-ID]/carescribe-dashboard \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000
```

## Environment Variables

- `VITE_API_BASE_URL`: Backend API base URL (default: `http://0.0.0.0:8083/billing`)
- `VITE_USE_MOCK_DATA`: Use mock data for development (default: `true`)

## Fixed Issues

- ✅ Fixed reduce error on empty arrays in dashboard calculations
- ✅ Switched from Next.js to Vite + React
- ✅ Replaced DaisyUI with Material UI
- ✅ Implemented organization-specific login (org ID + password)
- ✅ Users only see their own organization's data

## License

Private - Carescribe Internal Use
