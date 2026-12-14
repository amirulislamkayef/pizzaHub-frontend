import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth, db } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { ObjectId } from 'mongodb'

const PRICE_ID = process.env.STRIPE_PRICE_ID || 'price_1UmZYyFx70BKqUfke49WbppN'

async function getVendor() {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user
  if (!user) return { error: NextResponse.json({ success: false, message: 'Authentication required' }, { status: 401 }) }
  if (user.role !== 'vendor') return { error: NextResponse.json({ success: false, message: 'Vendor account required' }, { status: 403 }) }
  // Re-read premium from MongoDB — never trust the client/cookie claim.
  let fresh = null
  try { if (ObjectId.isValid(String(user.id))) fresh = await db.collection('user').findOne({ _id: new ObjectId(String(user.id)) }) } catch {}
  if (!fresh) fresh = await db.collection('user').findOne({ _id: String(user.id) })
  return { user: fresh || user }
}

export async function POST() {
  try {
    const { user, error } = await getVendor()
    if (error) return error
    if (user.premium === true) {
      return NextResponse.json({ success: false, message: 'Premium is already active for this account' }, { status: 400 })
    }
    const headersList = await headers()
    const origin = headersList.get('origin') || process.env.NEXT_PUBLIC_CLIENT_URL || 'http://localhost:3000'
    // NO webhooks: payment is verified afterwards by retrieving this session
    // from Stripe in /api/stripe/verify-payment.
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      client_reference_id: String(user._id || user.id),
      line_items: [{ price: PRICE_ID, quantity: 1 }],
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment-cancel`,
      metadata: { userId: String(user._id || user.id), userEmail: user.email, purpose: 'vendor-premium' },
      payment_intent_data: { receipt_email: user.email },
    })
    return NextResponse.json({ success: true, data: { url: session.url, sessionId: session.id } }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: err.statusCode || 500 })
  }
}
