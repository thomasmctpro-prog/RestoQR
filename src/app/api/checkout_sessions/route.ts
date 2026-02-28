import { NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-02-25.clover',
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, tableId, restaurantId, notes } = body;

    // Optional: Keep track of specific notes in the metadata of the checkout session
    const metadata = {
      tableId,
      restaurantId,
      notes: notes || '',
    };

    // Format items for Stripe Checkout
    const lineItems = items.map((item: any) => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: item.name,
          description: [
            item.quantity > 1 ? `x${item.quantity}` : '',
            item.cookingPreference ? `Cuisson: ${item.cookingPreference}` : '',
            item.note ? `Note: ${item.note}` : ''
          ].filter(Boolean).join(' | '),
        },
        unit_amount: Math.round(item.price * 100), // Stripe expects amounts in cents
      },
      quantity: item.quantity,
    }));

    // Generate dynamic success/cancel URLs based on the current domain
    const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    // Pass the encoded items to the success URL so we can save it to the DB mock
    // In a real app with pure webhooks, we would rely on the webhook 
    // but for this prototype, passing session_id is standard practice
    const successUrl = `${origin}/${restaurantId}/table/${tableId}/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}/${restaurantId}/table/${tableId}/cart?canceled=true`;

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata,
    });

    return NextResponse.json({ url: session.url, id: session.id });
  } catch (err: any) {
    console.error('Error creating checkout session:', err);
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de la création de la session de paiement.' },
      { status: 500 }
    );
  }
}
