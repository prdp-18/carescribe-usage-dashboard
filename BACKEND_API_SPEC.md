# Backend API Specification - Carescribe Dashboard

Complete API specification for the Carescribe Usage Dashboard frontend.

---

## Table of Contents

1. [Critical Requirements](#critical-requirements)
2. [Base URL](#base-url)
3. [Authentication](#1-organization-authentication)
4. [Consolidated Dashboard Endpoint](#2-consolidated-dashboard-endpoint-recommended)
5. [Individual Endpoints (Deprecated)](#3-individual-endpoints-deprecated)
6. [Error Responses](#error-responses)
7. [CORS Configuration](#cors-configuration)
8. [Example Implementation](#example-fastapi-implementation)

---

## Critical Requirements

### ⚠️ MUST HAVE for Accurate Cost Calculation

1. **Model Breakdown is MANDATORY**
   - Return **separate entries** for each model (pro, flash, flash-lite)
   - Do NOT aggregate tokens across models
   - Each model has different pricing

2. **Input/Output Token Split is REQUIRED**
   - Provide both `input_tokens` and `output_tokens` separately
   - Do NOT return only `total_tokens` or `used_tokens`
   - Required for accurate cost calculation

3. **Model Names Must Be Exact** (case-sensitive)
   - `gemini-2.5-pro`
   - `gemini-2.5-flash`
   - `gemini-2.5-flash-lite`

4. **Response Format**
   - Return arrays of objects
   - Each object = one model's usage for one time period
   - Example: If org used 3 models in October, return 3 separate entries

### Why This Matters

Different models have different pricing:
- **Pro**: $3.50/1M input, $10.50/1M output
- **Flash**: $0.35/1M input, $1.05/1M output
- **Flash Lite**: $0.10/1M input, $0.20/1M output

Without model breakdown and input/output split, accurate cost calculation is impossible!

---

## Base URL

All endpoints are under: `https://stage-server.carescribe.health/billing`

---

## 1. Organization Authentication

**Endpoint:** `POST /organizations/{org_id}/authenticate`

**Description:** Authenticates an organization and returns organization details.

**Path Parameters:**
- `org_id` (string/number): Organization ID (e.g., "8", "29", "30")

**Request Body:**
```json
{
  "password": "organization_password"
}
```

**Note:** If your system doesn't use passwords, you can:
- Make password optional in the request
- Or always return success if org_id exists

**Response (200 OK):**
```json
{
  "id": "8",
  "name": "Gunam",
  "organization_id": "8",
  "orgname": "Gunam",
  "city": "City Name",
  "state": "State Name"
}
```

**Response Fields:**
- `id` or `organization_id` (required)
- `name` or `orgname` (required)
- `city` (optional)
- `state` (optional)

**Error Responses:**
- `401`: Invalid password
- `404`: Organization not found

---

## 2. Consolidated Dashboard Endpoint (RECOMMENDED)

**🚀 Use this single endpoint instead of making 4 separate API calls!**

**Endpoint:** `GET /dashboard/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM&from_date=YYYY-MM-DD&to_date=YYYY-MM-DD`

**Description:** Returns all dashboard data in a single response.

**Path Parameters:**
- `org_id` (string/number): Organization ID

**Query Parameters:**
- `from_month` (required): Start month for monthly data (YYYY-MM format, e.g., "2025-10")
- `to_month` (required): End month for monthly data (YYYY-MM format, e.g., "2025-12")
- `from_date` (required): Start date for daily data (YYYY-MM-DD format, e.g., "2025-11-01")
- `to_date` (required): End date for daily data (YYYY-MM-DD format, e.g., "2025-11-10")

**Example Request:**
```
GET /billing/dashboard/9?from_month=2025-10&to_month=2025-12&from_date=2025-11-01&to_date=2025-11-10
```

**Response (200 OK):**
```json
{
  "organization_monthly_usage": [
    {
      "organization_id": "9",
      "total_tokens": 5000000,
      "input_tokens": 3500000,
      "output_tokens": 1500000,
      "usage_count": 100,
      "model_used": "gemini-2.5-pro",
      "month": "2025-10"
    },
    {
      "organization_id": "9",
      "total_tokens": 6000000,
      "input_tokens": 4200000,
      "output_tokens": 1800000,
      "usage_count": 120,
      "model_used": "gemini-2.5-flash",
      "month": "2025-10"
    }
  ],
  "organization_daily_usage": [
    {
      "organization_id": "9",
      "total_tokens": 150000,
      "input_tokens": 105000,
      "output_tokens": 45000,
      "usage_count": 10,
      "model_used": "gemini-2.5-pro",
      "date": "2025-11-01"
    },
    {
      "organization_id": "9",
      "total_tokens": 200000,
      "input_tokens": 140000,
      "output_tokens": 60000,
      "usage_count": 15,
      "model_used": "gemini-2.5-flash",
      "date": "2025-11-01"
    }
  ],
  "doctor_monthly_usage": [
    {
      "organization_id": "9",
      "doctor_id": "139",
      "doctor_name": "Dr Senthil M",
      "total_tokens": 800000,
      "input_tokens": 560000,
      "output_tokens": 240000,
      "usage_count": 20,
      "model_used": "gemini-2.5-pro",
      "month": "2025-10"
    },
    {
      "organization_id": "9",
      "doctor_id": "139",
      "doctor_name": "Dr Senthil M",
      "total_tokens": 600000,
      "input_tokens": 420000,
      "output_tokens": 180000,
      "usage_count": 15,
      "model_used": "gemini-2.5-flash",
      "month": "2025-10"
    }
  ],
  "doctor_daily_usage": [
    {
      "organization_id": "9",
      "doctor_id": "139",
      "doctor_name": "Dr Senthil M",
      "total_tokens": 25000,
      "input_tokens": 17500,
      "output_tokens": 7500,
      "usage_count": 2,
      "model_used": "gemini-2.5-pro",
      "date": "2025-11-01"
    }
  ]
}
```

**Response Structure:**
- `organization_monthly_usage`: Array of monthly organization usage (broken down by model)
- `organization_daily_usage`: Array of daily organization usage (broken down by model)
- `doctor_monthly_usage`: Array of monthly doctor usage (broken down by model)
- `doctor_daily_usage`: Array of daily doctor usage (broken down by model)

**Benefits:**
- ✅ Single API call instead of 4
- ✅ Faster dashboard loading
- ✅ Less network overhead
- ✅ Simpler frontend code

---

## 3. Individual Endpoints (Deprecated)

⚠️ **These endpoints are deprecated. Use the consolidated `/dashboard/{org_id}` endpoint instead.**

However, if you need to implement them separately for backward compatibility:

### 3.1 Organization Monthly Token Usage

**Endpoint:** `GET /org-token-stats/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM`

**Response:** Array of objects with model breakdown
```json
[
  {
    "organization_id": "9",
    "total_tokens": 5000000,
    "input_tokens": 3500000,
    "output_tokens": 1500000,
    "usage_count": 100,
    "model_used": "gemini-2.5-pro",
    "month": "2025-10"
  }
]
```

### 3.2 Organization Daily Token Usage

**Endpoint:** `GET /org-daily-token-usage/{org_id}?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD`

**Response:** Array of objects with model breakdown
```json
[
  {
    "organization_id": "9",
    "total_tokens": 150000,
    "input_tokens": 105000,
    "output_tokens": 45000,
    "usage_count": 10,
    "model_used": "gemini-2.5-pro",
    "date": "2025-11-01"
  }
]
```

### 3.3 Doctor Monthly Token Usage

**Endpoint:** `GET /org-doctors-token-usage/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM`

**Response:** Array of objects with model breakdown
```json
[
  {
    "organization_id": "9",
    "doctor_id": "139",
    "doctor_name": "Dr Senthil M",
    "total_tokens": 800000,
    "input_tokens": 560000,
    "output_tokens": 240000,
    "usage_count": 20,
    "model_used": "gemini-2.5-pro",
    "month": "2025-10"
  }
]
```

### 3.4 Doctor Daily Token Usage

**Endpoint:** `GET /org-doctors-daily-usage/{org_id}?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD`

**Response:** Array of objects with model breakdown
```json
[
  {
    "organization_id": "9",
    "doctor_id": "139",
    "doctor_name": "Dr Senthil M",
    "total_tokens": 25000,
    "input_tokens": 17500,
    "output_tokens": 7500,
    "usage_count": 2,
    "model_used": "gemini-2.5-pro",
    "date": "2025-11-01"
  }
]
```

---

## Required Fields Reference

### For Organization Usage Entries:
- ✅ `organization_id` (string/number)
- ✅ `total_tokens` (number)
- ✅ `input_tokens` (number) - **REQUIRED**
- ✅ `output_tokens` (number) - **REQUIRED**
- ✅ `usage_count` (number)
- ✅ `model_used` (string) - **REQUIRED**: `gemini-2.5-pro`, `gemini-2.5-flash`, or `gemini-2.5-flash-lite`
- ✅ `month` (string, YYYY-MM) - for monthly data
- ✅ `date` (string, YYYY-MM-DD) - for daily data

### For Doctor Usage Entries (includes all above, plus):
- ✅ `doctor_id` (string/number) - **REQUIRED**
- ✅ `doctor_name` (string) - can be empty string `""` if not available

---

## Error Responses

All endpoints should return appropriate HTTP status codes:

- **200 OK**: Success
- **400 Bad Request**: Invalid parameters
- **401 Unauthorized**: Authentication failed
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

**Error Response Format:**
```json
{
  "detail": "Error message description"
}
```

---

## CORS Configuration

The backend must allow CORS requests from:
- `http://localhost:3000` (development)
- `http://localhost:3001`, `3002`, `3003`, etc. (development - Vite auto-assigns ports)
- Your production frontend domain

**Example FastAPI CORS Configuration:**
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "https://your-frontend-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Example FastAPI Implementation

### Consolidated Dashboard Endpoint

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI()

class OrganizationUsageItem(BaseModel):
    organization_id: str
    total_tokens: int
    input_tokens: int
    output_tokens: int
    usage_count: int
    model_used: str  # gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite
    month: Optional[str] = None  # YYYY-MM format
    date: Optional[str] = None  # YYYY-MM-DD format

class DoctorUsageItem(BaseModel):
    organization_id: str
    doctor_id: str
    doctor_name: str
    total_tokens: int
    input_tokens: int
    output_tokens: int
    usage_count: int
    model_used: str
    month: Optional[str] = None
    date: Optional[str] = None

class DashboardResponse(BaseModel):
    organization_monthly_usage: List[OrganizationUsageItem]
    organization_daily_usage: List[OrganizationUsageItem]
    doctor_monthly_usage: List[DoctorUsageItem]
    doctor_daily_usage: List[DoctorUsageItem]

@app.get("/billing/dashboard/{org_id}", response_model=DashboardResponse)
async def get_dashboard_data(
    org_id: str,
    from_month: str,  # YYYY-MM
    to_month: str,    # YYYY-MM
    from_date: str,   # YYYY-MM-DD
    to_date: str      # YYYY-MM-DD
):
    """
    Returns all dashboard data in a single response.
    MUST return separate entries for each model.
    """
    # Your database queries here
    # IMPORTANT: Group by model, return separate entries
    
    return {
        "organization_monthly_usage": [
            # Separate entry for each model per month
        ],
        "organization_daily_usage": [
            # Separate entry for each model per day
        ],
        "doctor_monthly_usage": [
            # Separate entry for each doctor-model combination per month
        ],
        "doctor_daily_usage": [
            # Separate entry for each doctor-model combination per day
        ]
    }
```

### Authentication Endpoint

```python
@app.post("/billing/organizations/{org_id}/authenticate")
async def authenticate_organization(
    org_id: str,
    password: dict  # {"password": "..."}
):
    # Your authentication logic
    org = get_organization_by_id(org_id)
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    # Verify password if using passwords
    # if not verify_password(org_id, password.get("password")):
    #     raise HTTPException(status_code=401, detail="Invalid password")
    
    return {
        "id": str(org_id),
        "name": org.name,
        "organization_id": str(org_id),
        "orgname": org.name,
    }
```

---

## Testing Endpoints

### Test Consolidated Dashboard Endpoint
```bash
curl "http://0.0.0.0:8083/billing/dashboard/9?from_month=2025-10&to_month=2025-12&from_date=2025-11-01&to_date=2025-11-10"
```

### Test Authentication
```bash
curl -X POST "http://0.0.0.0:8083/billing/organizations/9/authenticate" \
  -H "Content-Type: application/json" \
  -d '{"password": "your_password"}'
```

---

## Implementation Checklist

- [ ] Implement `/dashboard/{org_id}` endpoint
- [ ] Return separate entries for each model (do not aggregate)
- [ ] Include `input_tokens` and `output_tokens` for all entries
- [ ] Use exact model names: `gemini-2.5-pro`, `gemini-2.5-flash`, `gemini-2.5-flash-lite`
- [ ] Configure CORS for frontend domain
- [ ] Handle date/month format correctly (YYYY-MM-DD, YYYY-MM)
- [ ] Return empty arrays if no data (not null)
- [ ] Include `doctor_name` (can be empty string if not available)

---

## Support

For questions or clarifications, refer to:
- `CONSOLIDATED_ENDPOINT_SPEC.md` - Detailed consolidated endpoint spec
- Frontend code in `src/services/api.ts` - See expected response format
