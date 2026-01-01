# Master CRM API

Centralized API for receiving and managing leads from multiple asset-specific websites (Waukesha, PowerPro, etc.).

## Overview

The Master CRM API provides a secure, centralized endpoint for collecting lead submissions from various asset-specific marketing websites. It validates incoming data, authenticates requests via API keys, and stores all leads in a centralized database for tracking and analytics.

## Features

- **REST API Endpoint**: Simple POST endpoint at `/api/crm/leads`
- **API Key Authentication**: Secure authentication using `x-api-key` header
- **Data Validation**: Comprehensive validation for all required and optional fields
- **Database Storage**: Centralized MySQL/TiDB database with indexed fields
- **Error Handling**: Detailed error messages and logging for debugging
- **TypeScript**: Full type safety across the entire stack

## API Endpoint

### POST `/api/crm/leads`

Submit a new lead to the centralized CRM.

**Headers:**
```
Content-Type: application/json
x-api-key: <your-api-key>
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1-555-0123",
  "message": "Interested in generator equipment",
  "equipmentInterest": "Waukesha VHP L7044GSI",
  "source": "waukesha",
  "metadata": "{\"campaign\":\"summer-2026\",\"referrer\":\"google\"}"
}
```

**Required Fields:**
- `name` (string, 1-255 characters)
- `email` (string, valid email format, max 320 characters)
- `source` (string, 1-100 characters) - Identifies the submitting website

**Optional Fields:**
- `phone` (string, max 50 characters)
- `message` (string)
- `equipmentInterest` (string)
- `metadata` (string, JSON format for additional data)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Lead submitted successfully"
}
```

**Error Responses:**

*401 Unauthorized - Missing or invalid API key:*
```json
{
  "success": false,
  "error": "Invalid or missing API key"
}
```

*400 Bad Request - Validation failed:*
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

*500 Internal Server Error:*
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "Error details..."
}
```

## Authentication

The API uses API key authentication. Valid API keys are configured in the server environment:

- `WAUKESHA_API_KEY` - For Waukesha site submissions
- `POWERPRO_API_KEY` - For PowerPro site submissions
- `MASTER_CRM_API_KEY` - Master key for admin access

Default keys (for development only):
- `waukesha-secret-key-2026`
- `powerpro-secret-key-2026`
- `master-crm-api-key-2026`

**Important:** Replace these with secure, randomly generated keys in production.

## Database Schema

The `leads` table stores all submitted leads:

| Column | Type | Description |
|--------|------|-------------|
| id | int | Auto-incrementing primary key |
| name | varchar(255) | Contact's full name |
| email | varchar(320) | Contact's email address |
| phone | varchar(50) | Contact's phone number (optional) |
| message | text | Message or inquiry (optional) |
| equipmentInterest | text | Equipment of interest (optional) |
| source | varchar(100) | Source website identifier |
| metadata | text | Additional data as JSON string (optional) |
| createdAt | timestamp | Record creation timestamp |
| updatedAt | timestamp | Last update timestamp |

**Indexes:**
- `email_idx` on `email` column
- `created_at_idx` on `createdAt` column
- `source_idx` on `source` column

## Development

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database

### Setup
```bash
# Install dependencies
pnpm install

# Push database schema
pnpm db:push

# Run tests
pnpm test

# Start development server
pnpm dev
```

### Testing

Run the automated test suite:
```bash
pnpm test
```

Or use the manual test script:
```bash
bash test-endpoint.sh
```

## Integration Example

### JavaScript/TypeScript (Node.js)
```javascript
const response = await fetch('https://your-api-url.com/api/crm/leads', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': 'your-api-key-here'
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1-555-0123',
    message: 'Interested in equipment',
    equipmentInterest: 'Generator Model XYZ',
    source: 'waukesha'
  })
});

const result = await response.json();
console.log(result);
```

### cURL
```bash
curl -X POST https://your-api-url.com/api/crm/leads \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "source": "waukesha"
  }'
```

## Deployment

The application is deployed on Manus hosting with automatic SSL and custom domain support.

### Environment Variables
All required environment variables are automatically injected by the Manus platform:
- `DATABASE_URL` - Database connection string
- `JWT_SECRET` - Session signing secret
- API keys (configure via Manus secrets management)

## License

MIT
