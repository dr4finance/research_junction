// netlify/functions/send-community-invite.js
// Verifies a completed Stripe Checkout session for the Community ($10/mo)
// plan, then emails the payer a Google Classroom invite + WhatsApp group
// invite via Resend.
//
// Required Netlify env vars:
//   STRIPE_SECRET_KEY      — same key used by create-checkout.js
//   RESEND_API_KEY         — Resend API key
//   COMMUNITY_CLASSROOM_URL (optional) — overrides the default classroom link below
//   COMMUNITY_WHATSAPP_URL  (optional) — overrides the default WhatsApp group link below

const DEFAULT_CLASSROOM_URL = 'https://classroom.google.com/c/ODU0NDMxMzE5MDgx?cjc=6uldqwwm';
const DEFAULT_WHATSAPP_URL = 'https://chat.whatsapp.com/HmeGMDyyaHGC1fLjla34AR';
const FROM_ADDRESS = 'Research Junction Institute <help@researchjunction.org>';

exports.handler = async function (event) {
    const CORS = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json',
    };

    if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
    if (event.httpMethod !== 'POST') return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Method not allowed' }) };

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const resendKey = process.env.RESEND_API_KEY;

    if (!stripeKey) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'STRIPE_SECRET_KEY not configured' }) };
    if (!resendKey) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'RESEND_API_KEY not configured' }) };

    try {
        const { sessionId } = JSON.parse(event.body || '{}');
        if (!sessionId) {
            return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'sessionId is required' }) };
        }

        // ── 1. Retrieve the Checkout Session from Stripe and verify payment ──
        const sessionResp = await fetch(
            `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
            { headers: { 'Authorization': `Bearer ${stripeKey}` } }
        );
        const session = await sessionResp.json();

        if (!sessionResp.ok) {
            return { statusCode: sessionResp.status, headers: CORS, body: JSON.stringify({ error: session.error?.message || 'Stripe session lookup failed' }) };
        }

        if (session.payment_status !== 'paid') {
            return { statusCode: 402, headers: CORS, body: JSON.stringify({ error: 'Payment not completed for this session' }) };
        }

        const email = session.customer_details?.email || session.customer_email;
        const name = session.customer_details?.name || '';

        if (!email) {
            return { statusCode: 422, headers: CORS, body: JSON.stringify({ error: 'No email found on this session' }) };
        }

        // Idempotency note: this function may be called more than once for the
        // same session (e.g. page refresh). Resend doesn't dedupe automatically,
        // so the client should avoid re-calling once it has received a success
        // response for a given session_id (see sessionStorage guard in community.html).

        const classroomUrl = process.env.COMMUNITY_CLASSROOM_URL || DEFAULT_CLASSROOM_URL;
        const whatsappUrl = process.env.COMMUNITY_WHATSAPP_URL || DEFAULT_WHATSAPP_URL;
        const greetingName = name ? name.split(' ')[0] : 'there';

        // ── 2. Send the invitation email via Resend ──
        const emailHtml = `
<div style="font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0D1425;">
  <div style="background:#0D1425; padding: 28px 32px; border-radius: 16px 16px 0 0;">
    <span style="color:#fff; font-weight:700; font-size:18px;">Research Junction <span style="color:#72AEF4; font-weight:400;">Institute</span></span>
  </div>
  <div style="background:#ffffff; border:1px solid #eef0f2; border-top:none; border-radius:0 0 16px 16px; padding: 32px;">
    <h1 style="font-size:22px; margin:0 0 16px;">Welcome to the Community, ${greetingName}! 🎉</h1>
    <p style="font-size:15px; line-height:1.6; color:#374151; margin:0 0 16px;">
      Your payment has been confirmed and your spot in the Research Junction Community is reserved. You're one click away from joining your virtual classroom, where you'll connect with active research teams and ongoing projects.
    </p>
    <div style="text-align:center; margin: 28px 0;">
      <a href="${classroomUrl}" style="background:#2F6BE8; color:#ffffff; text-decoration:none; font-weight:700; font-size:15px; padding:14px 32px; border-radius:999px; display:inline-block;">
        Join Your Classroom
      </a>
    </div>
    <p style="font-size:13px; line-height:1.6; color:#6b7280; margin:0 0 8px;">
      If the button above doesn't work, copy and paste this link into your browser:
    </p>
    <p style="font-size:13px; word-break:break-all; color:#2F6BE8; margin:0 0 24px;">
      ${classroomUrl}
    </p>
    <div style="border-top:1px solid #eef0f2; margin: 28px 0; padding-top: 28px;">
      <p style="font-size:15px; line-height:1.6; color:#374151; margin:0 0 16px;">
        One more thing — join our community's WhatsApp group to connect with peers, get quick answers, and stay on top of announcements.
      </p>
      <div style="text-align:center; margin: 0 0 8px;">
        <a href="${whatsappUrl}" style="background:#25D366; color:#ffffff; text-decoration:none; font-weight:700; font-size:15px; padding:14px 32px; border-radius:999px; display:inline-block;">
          Join the WhatsApp Group
        </a>
      </div>
      <p style="font-size:13px; word-break:break-all; color:#25D366; margin:8px 0 0; text-align:center;">
        ${whatsappUrl}
      </p>
    </div>
    <p style="font-size:13px; line-height:1.6; color:#6b7280; margin:24px 0 0;">
      Questions? Reply to this email or reach us at help@researchjunction.org.
    </p>
  </div>
  <p style="text-align:center; font-size:11px; color:#9ca3af; margin-top:20px;">
    &copy; 2026 Research Junction Institute. Registered Non-Profit.
  </p>
</div>`.trim();

        const resendResp = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${resendKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: FROM_ADDRESS,
                to: email,
                subject: 'Welcome to the Community — Your Classroom & WhatsApp Invites',
                html: emailHtml,
            }),
        });

        const resendData = await resendResp.json();

        if (!resendResp.ok) {
            return { statusCode: resendResp.status, headers: CORS, body: JSON.stringify({ error: resendData.message || 'Email send failed' }) };
        }

        return {
            statusCode: 200,
            headers: CORS,
            body: JSON.stringify({ success: true, email, emailId: resendData.id }),
        };

    } catch (err) {
        return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
    }
};
