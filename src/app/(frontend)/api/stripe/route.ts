/* eslint-disable @typescript-eslint/no-unused-vars */

import { headers } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import { stripe } from '@/lib/stripe'

async function fetchClientSecret() {
    // Prefer the request's Origin header, but fall back to the known site URL:
    // some clients (proxies, same-origin requests in certain browsers, bots/health
    // checks) don't send an Origin header, which previously produced an invalid
    // return_url like "null/return?..." and made Stripe reject the session.
    const origin =
      (await headers()).get('origin') ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      'http://localhost:3000'

    // Create Checkout Sessions from body params.
    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded',
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of
          // the product you want to sell
          price: process.env.STRIPE_PRICE_ID, // Replace with your actual Price ID
          quantity: 1
        }
      ],
      mode: 'payment',
      return_url: `${origin}/return?session_id={CHECKOUT_SESSION_ID}`,
    })
  
    return session.client_secret
}

// HTTP handler for the API route
export async function POST(request: NextRequest) {
  try {
    const clientSecret = await fetchClientSecret()
    return NextResponse.json({ clientSecret })
  } catch (error) {
    console.error('[STRIPE:SESSION] ❌ Error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}