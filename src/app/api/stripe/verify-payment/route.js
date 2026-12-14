import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth, db } from '@/lib/auth'
import { stripe } from '@/lib/stripe'
import { ObjectId } from 'mongodb'

const PRICE_ID = process.env.STRIPE_PRICE_ID || 'price_1UmZYyFx70BKqUfke49WbppN'
const fail = (status, message) => NextResponse.json({ success: false, message }, { status })

async function findUser(id) {
  const col = db.collection('user')
  try { if (ObjectId.isValid(String(id))) { const d = await col.findOne({ _id: new ObjectId(String(id)) }); if (d) return d } } catch {}
  return (await col.findOne({ _id: String(id) })) || (await col.findOne({ id: String(id) }))
}

// NO WEBHOOKS: independently retrieve the Checkout Session from Stripe and
// verify mode, ownership (metadata + client_reference_id), payment_status,
// price ID and quantity before activating Premium. Idempotent via the unique
// stripeSessionId index on `payments`.
export async function POST(req) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    const user = session?.user
    if (!user) return fail(401, 'Authentication required')
    if (user.role !== 'vendor') return fail(403, 'Vendor account required')

    const body = await req.json().catch(() => ({}))
    const sessionId = String(body.sessionId || body.session_id || '').trim()
    if (!sessionId.startsWith('cs_')) return fail(400, 'A valid Stripe Checkout session_id is required')

    const existing = await db.collection('payments').findOne({ stripeSessionId: sessionId })
    if (existing) return NextResponse.json({ success: true, data: { premium: true, alreadyVerified: true, payment: existing } })

    const checkout = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items', 'payment_intent'] })
    if (checkout.mode !== 'payment') return fail(400, 'Checkout session is not a payment session')
    if (checkout.metadata?.userId !== String(user.id)) return fail(403, 'This payment does not belong to your account')
    if (checkout.client_reference_id && checkout.client_reference_id !== String(user.id)) return fail(403, 'Payment account mismatch')
    if (checkout.payment_status !== 'paid') return fail(400, 'Payment has not been completed')
    const line = (checkout.line_items?.data || []).find((i) => i.price?.id === PRICE_ID)
    if (!line || Number(line.quantity) !== 1) return fail(400, 'Unexpected price or quantity on this checkout session')

    const userDoc = await findUser(checkout.metadata.userId)
    if (!userDoc) return fail(404, 'User account not found')
    const paymentIntentId = typeof checkout.payment_intent === 'object' ? checkout.payment_intent?.id : checkout.payment_intent
    const now = new Date()
    const payment = {
      userId: String(user.id), userEmail: checkout.metadata.userEmail || user.email, userName: user.name,
      stripeSessionId: checkout.id, stripePaymentIntentId: paymentIntentId || null,
      priceId: PRICE_ID, amount: (checkout.amount_total ?? 0) / 100, currency: checkout.currency || 'usd',
      status: 'paid', createdAt: new Date(checkout.created * 1000), verifiedAt: now, premiumActivated: true,
    }
    try {
      await db.collection('payments').insertOne(payment)
    } catch (e) {
      if (e.code === 11000) {
        const dup = await db.collection('payments').findOne({ stripeSessionId: sessionId })
        if (dup) return NextResponse.json({ success: true, data: { premium: true, alreadyVerified: true, payment: dup } })
      }
      throw e
    }
    await db.collection('user').updateOne(
      { _id: userDoc._id },
      { $set: { premium: true, stripeSessionId: checkout.id, stripePaymentIntentId: paymentIntentId || null, premiumPaidAt: now, updatedAt: now } },
    )
    return NextResponse.json({ success: true, data: { premium: true, alreadyVerified: false, payment } })
  } catch (e) {
    return fail(e.statusCode || 500, e.message || 'Payment verification failed')
  }
}
