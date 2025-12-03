# Consolidated Dashboard Endpoint Specification

## Single Endpoint for All Dashboard Data

Instead of 4 separate API calls, use **ONE endpoint** that returns all dashboard data in a single response.

---

## Endpoint

**`GET /billing/dashboard/{org_id}?from_month=YYYY-MM&to_month=YYYY-MM&from_date=YYYY-MM-DD&to_date=YYYY-MM-DD`**

**Example:**
```
GET http://0.0.0.0:8083/billing/dashboard/9?from_month=2025-10&to_month=2025-12&from_date=2025-11-01&to_date=2025-11-10
```

**Query Parameters:**
- `from_month` (required): Start month for monthly data (YYYY-MM format)
- `to_month` (required): End month for monthly data (YYYY-MM format)
- `from_date` (required): Start date for daily data (YYYY-MM-DD format)
- `to_date` (required): End date for daily data (YYYY-MM-DD format)

---

## Response Format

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

---

## Required Fields for Each Entry

### Organization Usage (monthly & daily):
- ✅ `organization_id` (string/number)
- ✅ `total_tokens` (number)
- ✅ `input_tokens` (number) - **REQUIRED**
- ✅ `output_tokens` (number) - **REQUIRED**
- ✅ `usage_count` (number)
- ✅ `model_used` (string) - **REQUIRED**: `gemini-2.5-pro`, `gemini-2.5-flash`, or `gemini-2.5-flash-lite`
- ✅ `month` (string, YYYY-MM format) - for monthly usage
- ✅ `date` (string, YYYY-MM-DD format) - for daily usage

### Doctor Usage (monthly & daily):
- ✅ All fields from Organization Usage above, PLUS:
- ✅ `doctor_id` (string/number) - **REQUIRED**
- ✅ `doctor_name` (string) - can be empty string if not available

---

## ⚠️ CRITICAL REQUIREMENTS

1. **Model Breakdown is MANDATORY**: 
   - Return **separate entries** for each model
   - Do NOT aggregate tokens across models
   - Example: If org used 3 models in October, return 3 separate entries in `organization_monthly_usage`

2. **Input/Output Token Split is REQUIRED**:
   - Provide both `input_tokens` and `output_tokens` separately
   - Do NOT return only `total_tokens`
   - Required for accurate cost calculation

3. **Model Names Must Be Exact**:
   - `gemini-2.5-pro`
   - `gemini-2.5-flash`
   - `gemini-2.5-flash-lite`
   - Case-sensitive, exact match required

4. **Response Structure**:
   - Return a JSON object with 4 arrays:
     - `organization_monthly_usage`: Array of monthly org usage (broken down by model)
     - `organization_daily_usage`: Array of daily org usage (broken down by model)
     - `doctor_monthly_usage`: Array of monthly doctor usage (broken down by model)
     - `doctor_daily_usage`: Array of daily doctor usage (broken down by model)

---

## Why This Design?

- **Single API Call**: Reduces network requests from 4 to 1
- **Faster Loading**: All data loads in parallel on backend
- **Simpler Frontend**: One function call instead of 4
- **Better Performance**: Less overhead, faster dashboard load

---

## Example FastAPI Implementation

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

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
    # Your logic to fetch all data
    # Return separate entries for each model
    
    return {
        "organization_monthly_usage": [...],  # Broken down by model
        "organization_daily_usage": [...],    # Broken down by model
        "doctor_monthly_usage": [...],        # Broken down by model
        "doctor_daily_usage": [...]            # Broken down by model
    }
```

---

## Testing

```bash
curl "http://0.0.0.0:8083/billing/dashboard/9?from_month=2025-10&to_month=2025-12&from_date=2025-11-01&to_date=2025-11-10"
```

---

## Migration Notes

- **Old endpoints** (can be deprecated after migration):
  - `/org-token-stats/{org_id}`
  - `/org-daily-token-usage/{org_id}`
  - `/org-doctors-token-usage/{org_id}`
  - `/org-doctors-daily-usage/{org_id}`

- **New endpoint** (use this):
  - `/dashboard/{org_id}` - Returns all data in one call



