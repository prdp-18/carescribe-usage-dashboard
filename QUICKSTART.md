# Quick Start Guide - Carescribe Usage Dashboard

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Visit http://localhost:3000 (or the port shown in terminal)

## Login

The dashboard uses **organization-specific login** (not email/password).

### Mock Credentials (for development)

- **Org ID**: `org-001`, **Password**: `apollo123`
- **Org ID**: `org-002`, **Password**: `fortis123`
- **Org ID**: `org-003`, **Password**: `max123`
- **Org ID**: `org-004`, **Password**: `manipal123`
- **Org ID**: `org-005`, **Password**: `aiims123`

Each organization can only see their own usage data.

## Features Overview

1. **Login Page** (`/login`)
   - Organization ID + Password authentication
   - Session stored in localStorage
   - Each organization sees only their data

2. **Dashboard Page** (`/dashboard`)
   - **Summary Cards**:
     - Total Tokens (Selected Range)
     - Total Tokens (Today)
     - Total Cost (USD/INR) - Selected Range
     - Current Month Org Cost (INR)
     - Current Month Doctor Cost (INR)
     - Most Used Model
     - Total Patients Processed
   
   - **Charts**:
     - Daily Token Usage (line chart)
     - Daily Cost (INR) (line chart)
     - Model Breakdown - Tokens (pie chart)
     - Model Breakdown - Cost (pie chart)
   
   - **Doctor Usage Table**:
     - Toggle between "Monthly Usage" and "Today's Usage"
     - Month filter for monthly view
     - Search by doctor name or ID
     - Shows month column with current month indicator
     - Pagination support

   - **Filters**:
     - Month range selector
     - Custom date range selector
     - Model filter (Pro/Flash/Flash Lite/All)

## Switching to Production API

1. Create `.env` file in the root directory:
```env
VITE_API_BASE_URL=http://your-api-url:8083/billing
VITE_USE_MOCK_DATA=false
```

2. **Important**: For Vite, environment variables must be prefixed with `VITE_` to be accessible in the browser.

3. Restart the dev server:
```bash
npm run dev
```

## Environment Variables

- `VITE_API_BASE_URL`: Backend API base URL (default: `http://0.0.0.0:8083/billing`)
- `VITE_USE_MOCK_DATA`: Set to `false` to use real API, `true` for mock data (default: `true`)

## API Endpoints Expected

The dashboard expects these backend endpoints:

1. `POST /organizations/{org_id}/authenticate` - Organization authentication
2. `GET /org-token-stats/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM` - Organization monthly usage
3. `GET /org-daily-token-usage/{org_id}?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD` - Organization daily usage
4. `GET /org-doctors-token-usage/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM` - Doctor monthly usage
5. `GET /org-doctors-daily-usage/{org_id}?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD` - Doctor daily usage

## Building for Production

```bash
# Build the app
npm run build

# Preview the production build
npm run preview
```

## Docker Build

```bash
# Build Docker image
docker build -t carescribe-dashboard .

# Run container
docker run -p 3000:3000 \
  -e VITE_API_BASE_URL=http://your-api-url:8083/billing \
  -e VITE_USE_MOCK_DATA=false \
  carescribe-dashboard
```

## Testing Production Data

1. Ensure your `.env` file has:
   ```env
   VITE_API_BASE_URL=http://your-production-api:8083/billing
   VITE_USE_MOCK_DATA=false
   ```

2. Restart the dev server (Vite requires restart to pick up env changes):
   ```bash
   npm run dev
   ```

3. Login with your organization credentials (from your production system)

4. Verify data is loading from the API (check browser Network tab)

## Troubleshooting

- **Environment variables not working**: Make sure they start with `VITE_` prefix
- **API calls failing**: Check CORS settings on your backend API
- **No data showing**: Verify API endpoints return data in the expected format
- **Login not working**: Ensure authentication endpoint exists and returns organization data

## Tech Stack

- **Framework**: React 18 + Vite
- **UI Library**: Material UI (MUI)
- **Charts**: Recharts
- **Routing**: React Router v6
- **Date Handling**: date-fns
