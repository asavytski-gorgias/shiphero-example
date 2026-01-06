# ShipHero-Gorgias Integration

A simple middleware endpoint that connects Gorgias helpdesk with ShipHero order management. When a ticket is created/updated in Gorgias, this endpoint fetches the customer's order information from ShipHero.

## Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/shiphero` | POST | Fetch real orders from ShipHero by customer email |
| `/api/shiphero` | GET | Health check |
| `/api/shiphero/mock` | POST | Returns mock order data for testing |

## Setup

### 1. Environment Variables

Copy `.env.example` to `.env.local` and add your ShipHero credentials:

```bash
cp .env.example .env.local
```

```env
SHIPHERO_ACCESS_TOKEN=your_access_token_here
```

**Getting ShipHero Credentials:**
1. Go to https://app.shiphero.com/dashboard/users
2. Click "+Add Third-Party Developer"
3. Copy the Bearer Token

### 2. Local Development

```bash
npm install
npm run dev
```

Test the mock endpoint:
```bash
curl -X POST http://localhost:3000/api/shiphero/mock \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

### 3. Deploy to Vercel

```bash
# Push to GitHub first, then:
vercel
```

Or connect your GitHub repo to Vercel and it will auto-deploy.

**Remember to add `SHIPHERO_ACCESS_TOKEN` in Vercel Environment Variables!**

## Gorgias Setup

### 1. Create HTTP Integration

In Gorgias, go to **Settings > Integrations > HTTP Integration** and create:

- **Name**: ShipHero Orders
- **URL**: `https://your-vercel-url.vercel.app/api/shiphero`
- **Method**: POST
- **Request Content Type**: application/json
- **Triggers**: ticket_created, ticket_updated
- **Request Body**:
```json
{
  "ticket": {
    "id": "{{ticket.id}}",
    "customer": {
      "email": "{{ticket.customer.email}}"
    }
  }
}
```

### 2. Create Widget

Create a widget attached to the HTTP integration with this template:

```json
{
  "type": "wrapper",
  "widgets": [
    {
      "type": "card",
      "title": "ShipHero Orders",
      "widgets": [
        {
          "type": "text",
          "path": "_meta.customer_name",
          "title": "Customer"
        },
        {
          "type": "text",
          "path": "_meta.total_orders",
          "title": "Total Orders"
        },
        {
          "type": "text",
          "path": "_meta.total_spent",
          "title": "Total Spent"
        },
        {
          "type": "list",
          "path": "orders",
          "widgets": [
            {
              "type": "card",
              "path": ".",
              "widgets": [
                {"type": "text", "path": "order_number", "title": "Order #"},
                {"type": "text", "path": "status", "title": "Status"},
                {"type": "text", "path": "shipment_status", "title": "Shipment"},
                {"type": "text", "path": "total", "title": "Total"},
                {"type": "text", "path": "shipping_to", "title": "Ship To"},
                {"type": "text", "path": "tracking_number", "title": "Tracking"},
                {"type": "text", "path": "carrier", "title": "Carrier"},
                {"type": "link", "path": "tracking_url", "title": "Track Package"}
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

## Response Format (Mock - Donna Paulsen)

```json
{
  "_meta": {
    "total_orders": 55,
    "total_spent": "$31,906.97",
    "customer_name": "Donna Paulsen",
    "customer_since": "06/17/2025",
    "tags": ["Inactive Subscriber"]
  },
  "orders": [
    {
      "order_number": "#1166",
      "status": "Fulfilled",
      "payment_status": "Paid",
      "order_date": "Today at 12:11 PM",
      "total": "$1,754.00",
      "shipping_to": "San Francisco, CA",
      "tracking_number": "1Z12345E0205271688",
      "tracking_url": "https://www.ups.com/WebTracking?...",
      "carrier": "UPS",
      "shipment_status": "In transit",
      "line_items": [
        { "sku": "EF-BITTY-EGGSHELL", "name": "Bitty Bowl - Eggshell", "quantity": 8 },
        { "sku": "EF-DINNER-EGGSHELL", "name": "Dinner Plate - Eggshell", "quantity": 5 }
      ]
    }
  ]
}
```

## Tech Stack

- Next.js 15 (App Router)
- Vercel Serverless Functions
- ShipHero GraphQL API
