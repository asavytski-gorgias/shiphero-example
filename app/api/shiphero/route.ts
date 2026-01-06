import { NextRequest, NextResponse } from 'next/server';

// ShipHero GraphQL endpoint
const SHIPHERO_API_URL = 'https://public-api.shiphero.com/graphql';

interface ShipHeroOrder {
  id: string;
  order_number: string;
  fulfillment_status: string;
  order_date: string;
  total_price: string;
  shipping_address: {
    first_name: string;
    last_name: string;
    city: string;
    state: string;
    country: string;
  };
  shipments: Array<{
    id: string;
    shipping_labels: Array<{
      tracking_number: string;
      carrier: string;
      shipping_name: string;
    }>;
  }>;
}

interface GorgiasRequest {
  ticket?: {
    id: number;
    customer: {
      email: string;
      name?: string;
    };
  };
  customer?: {
    email: string;
  };
  // Direct email param for testing
  email?: string;
}

async function fetchShipHeroOrders(email: string, accessToken: string): Promise<ShipHeroOrder[]> {
  const query = `
    query GetOrdersByEmail($email: String!) {
      orders(email: $email) {
        request_id
        complexity
        data(first: 10) {
          edges {
            node {
              id
              order_number
              fulfillment_status
              order_date
              total_price
              shipping_address {
                first_name
                last_name
                city
                state
                country
              }
              shipments {
                id
                shipping_labels {
                  tracking_number
                  carrier
                  shipping_name
                }
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(SHIPHERO_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      query,
      variables: { email },
    }),
  });

  if (!response.ok) {
    throw new Error(`ShipHero API error: ${response.status}`);
  }

  const result = await response.json();

  if (result.errors) {
    throw new Error(`ShipHero GraphQL error: ${JSON.stringify(result.errors)}`);
  }

  return result.data?.orders?.data?.edges?.map((edge: { node: ShipHeroOrder }) => edge.node) || [];
}

function formatOrdersForGorgias(orders: ShipHeroOrder[]) {
  if (orders.length === 0) {
    return {
      _meta: {
        message: 'No orders found for this customer'
      },
      orders: []
    };
  }

  return {
    _meta: {
      total_orders: orders.length
    },
    orders: orders.map(order => {
      const latestShipment = order.shipments?.[0];
      const latestLabel = latestShipment?.shipping_labels?.[0];

      return {
        order_number: order.order_number,
        status: order.fulfillment_status,
        order_date: new Date(order.order_date).toLocaleDateString(),
        total: order.total_price ? `$${order.total_price}` : 'N/A',
        shipping_to: order.shipping_address
          ? `${order.shipping_address.city}, ${order.shipping_address.state}`
          : 'N/A',
        tracking_number: latestLabel?.tracking_number || 'Not shipped yet',
        carrier: latestLabel?.carrier || 'N/A',
      };
    })
  };
}

export async function POST(request: NextRequest) {
  try {
    // Get ShipHero token from environment
    const shipheroToken = process.env.SHIPHERO_ACCESS_TOKEN;

    if (!shipheroToken) {
      return NextResponse.json(
        { error: 'ShipHero access token not configured' },
        { status: 500 }
      );
    }

    const body: GorgiasRequest = await request.json();

    // Extract email from various possible request formats
    const email = body.ticket?.customer?.email || body.customer?.email || body.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Customer email not provided' },
        { status: 400 }
      );
    }

    // Fetch orders from ShipHero
    const orders = await fetchShipHeroOrders(email, shipheroToken);

    // Format response for Gorgias widget
    const formattedData = formatOrdersForGorgias(orders);

    return NextResponse.json(formattedData);

  } catch (error) {
    console.error('ShipHero integration error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint for health check / testing
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'ShipHero-Gorgias Integration',
    endpoints: {
      POST: 'Send { "email": "customer@example.com" } to fetch orders'
    }
  });
}
