import { NextRequest, NextResponse } from 'next/server';

// Mock endpoint for testing Gorgias widget with real customer data
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = body.ticket?.customer?.email || body.customer?.email || body.email;

    if (!email) {
      return NextResponse.json(
        { error: 'Customer email not provided' },
        { status: 400 }
      );
    }

    // Return mock data based on Donna Paulsen's actual order data
    return NextResponse.json({
      _meta: {
        total_orders: 55,
        total_spent: '$31,906.97',
        customer_email: email,
        customer_name: 'Donna Paulsen',
        customer_since: '06/17/2025',
        tags: ['Inactive Subscriber']
      },
      orders: [
        {
          order_number: '#1166',
          status: 'Fulfilled',
          payment_status: 'Paid',
          order_date: 'Today at 12:11 PM',
          total: '$1,754.00',
          shipping_to: 'San Francisco, CA',
          tracking_number: '1Z12345E0205271688',
          tracking_url: 'https://www.ups.com/WebTracking?loc=en_US&requester=ST&tracknum=1Z12345E0205271688',
          carrier: 'UPS',
          shipment_status: 'In transit',
          line_items: [
            { sku: 'EF-BITTY-EGGSHELL', name: 'Bitty Bowl - Eggshell', quantity: 8, price: '$14.00' },
            { sku: 'EF-DINNER-EGGSHELL', name: 'Dinner Plate - Eggshell', quantity: 5, price: '$48.00' },
            { sku: 'EF-SIDE-EGGSHELL', name: 'Side Plate - Eggshell', quantity: 12, price: '$36.00' },
            { sku: 'EF-MUG-EGGSHELL', name: 'The Mug - Eggshell', quantity: 20, price: '$44.00' },
            { sku: 'EF-TINY-EGGSHELL', name: 'Tiny Cup - Eggshell', quantity: 5, price: '$18.00' }
          ],
          shipping_address: {
            name: 'Donna Paulsen',
            address1: '415 Mission Street',
            city: 'San Francisco',
            state: 'CA',
            zip: '94105',
            country: 'United States'
          }
        },
        {
          order_number: '#1152',
          status: 'Fulfilled',
          payment_status: 'Paid',
          order_date: '2025-01-02',
          total: '$892.00',
          shipping_to: 'San Francisco, CA',
          tracking_number: '1Z12345E0205271675',
          carrier: 'UPS',
          shipment_status: 'Delivered'
        },
        {
          order_number: '#1138',
          status: 'Fulfilled',
          payment_status: 'Paid',
          order_date: '2024-12-28',
          total: '$456.00',
          shipping_to: 'San Francisco, CA',
          tracking_number: '1Z12345E0205271662',
          carrier: 'UPS',
          shipment_status: 'Delivered'
        }
      ]
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'ShipHero-Gorgias Mock Integration',
    description: 'Returns mock order data for Donna Paulsen (East Fork customer)'
  });
}
