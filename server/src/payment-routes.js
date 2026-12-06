import express from 'express';
import crypto from 'node:crypto';

const router = express.Router();
const CURRENCIES = new Set(['NGN', 'USD']);
const PURPOSES = new Set(['operations', 'programmes', 'charitable_assistance']);

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function paymentEnabled(req, res, next) {
  if (process.env.PAYMENTS_ENABLED !== 'true') {
    return res.status(503).json({ error: 'Online contributions are not enabled yet. Please try again later.' });
  }
  next();
}

async function providerRequest(url, secret, body, method = 'POST') {
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status === false || payload.status === 'error') {
    const error = new Error(payload.message || 'The payment provider could not process the request.');
    error.status = 502;
    throw error;
  }
  return payload;
}

function makeReference(prefix) {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
}

export default function paymentRouter(pool) {
  const limiter = express.Router();

  limiter.post('/initialize', paymentEnabled, async (req, res) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const name = String(req.body?.name || '').trim().slice(0, 120);
      const provider = String(req.body?.provider || '').toLowerCase();
      const currency = String(req.body?.currency || '').toUpperCase();
      const frequency = String(req.body?.frequency || 'once').toLowerCase();
      const purpose = String(req.body?.purpose || 'operations');
      const amount = Number(req.body?.amount);

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) return res.status(400).json({ error: 'Enter a valid email address.' });
      if (!['paystack', 'flutterwave'].includes(provider)) return res.status(400).json({ error: 'Choose a supported payment provider.' });
      if (!CURRENCIES.has(currency)) return res.status(400).json({ error: 'Choose NGN or USD.' });
      if (!['once', 'monthly'].includes(frequency)) return res.status(400).json({ error: 'Choose one-time or monthly giving.' });
      if (!PURPOSES.has(purpose)) return res.status(400).json({ error: 'Choose a valid contribution purpose.' });
      if (!Number.isFinite(amount) || amount < 1 || amount > 10000000 || Math.round(amount * 100) !== amount * 100) return res.status(400).json({ error: 'Enter a valid contribution amount.' });

      const secret = provider === 'paystack' ? process.env.PAYSTACK_SECRET_KEY : process.env.FLUTTERWAVE_SECRET_KEY;
      if (!secret) return res.status(503).json({ error: `${provider} is not configured on the server.` });
      const reference = makeReference(provider === 'paystack' ? 'CLPS' : 'CLFW');
      const insert = await pool.query(
        `INSERT INTO donations(reference, donor_name, donor_email, amount, currency, provider, frequency, purpose, status)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,'initializing') RETURNING id, reference`,
        [reference, name || null, email, amount, currency, provider, frequency, purpose]
      );
      const donationId = insert.rows[0].id;
      let checkoutUrl;
      let providerPlanId = null;

      if (provider === 'paystack') {
        let planCode;
        if (frequency === 'monthly') {
          const plan = await providerRequest('https://api.paystack.co/plan', secret, {
            name: `Catholic Life monthly contribution ${currency} ${amount}`,
            interval: 'monthly',
            amount: Math.round(amount * 100),
            currency
          });
          planCode = plan.data?.plan_code;
          if (!planCode) throw new Error('Paystack did not return a monthly plan code.');
          providerPlanId = planCode;
        }
        const initialized = await providerRequest('https://api.paystack.co/transaction/initialize', secret, {
          email,
          amount: String(Math.round(amount * 100)),
          currency,
          reference,
          callback_url: process.env.PAYSTACK_CALLBACK_URL || undefined,
          ...(planCode ? { plan: planCode } : {}),
          metadata: { donation_id: String(donationId), purpose, frequency, donor_name: name }
        });
        checkoutUrl = initialized.data?.authorization_url;
      } else {
        if (frequency === 'monthly') {
          const plan = await providerRequest('https://api.flutterwave.com/v3/payment-plans', secret, {
            amount,
            name: `Catholic Life monthly contribution ${currency} ${amount}`,
            interval: 'monthly',
            currency
          });
          providerPlanId = plan.data?.id;
          if (!providerPlanId) throw new Error('Flutterwave did not return a monthly plan ID.');
        }
        const initialized = await providerRequest('https://api.flutterwave.com/v3/payments', secret, {
          tx_ref: reference,
          amount,
          currency,
          redirect_url: process.env.FLUTTERWAVE_REDIRECT_URL || process.env.PAYSTACK_CALLBACK_URL,
          payment_options: 'card,banktransfer,ussd',
          customer: { email, name: name || 'Catholic Life supporter' },
          customizations: {
            title: 'Catholic Life contribution',
            description: purpose.replaceAll('_', ' '),
            logo: process.env.CATHOLIC_LIFE_LOGO_URL || undefined
          },
          ...(providerPlanId ? { payment_plan: providerPlanId } : {}),
          meta: { donation_id: donationId, purpose, frequency }
        });
        checkoutUrl = initialized.data?.link;
      }

      if (!checkoutUrl) throw new Error('The payment provider did not return a checkout link.');
      await pool.query(
        `UPDATE donations SET status='pending', provider_plan_id=$2, updated_at=NOW() WHERE id=$1`,
        [donationId, providerPlanId ? String(providerPlanId) : null]
      );
      res.status(201).json({ reference, checkout_url: checkoutUrl, provider, frequency, amount, currency });
    } catch (error) {
      console.error('Donation initialization failed:', error.message);
      res.status(error.status || 500).json({ error: error.status ? error.message : 'Could not start the contribution. Please try again.' });
    }
  });

  router.get('/callback', (req, res) => {
    const reference = String(req.query.reference || req.query.tx_ref || '').replace(/[<>"'&]/g, '');
    res.type('html').send(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Catholic Life contribution</title></head><body style="font-family:Arial,sans-serif;padding:32px;max-width:560px;margin:auto;color:#28151D"><h2>Thank you for supporting Catholic Life</h2><p>Your payment provider has returned you to Catholic Life. Payment confirmation may take a short time.</p><p>Contribution reference: <strong>${reference || 'Not supplied'}</strong></p><p>Return to the Catholic Life app and use Check payment status. Do not make another payment while this one is being confirmed.</p></body></html>`);
  });

  limiter.get('/verify/:reference', async (req, res) => {
    try {
      const reference = String(req.params.reference || '');
      const result = await pool.query('SELECT * FROM donations WHERE reference=$1', [reference]);
      const donation = result.rows[0];
      if (!donation) return res.status(404).json({ error: 'Contribution reference not found.' });
      let verified;
      if (donation.provider === 'paystack') {
        verified = await providerRequest(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, process.env.PAYSTACK_SECRET_KEY, null, 'GET');
        const data = verified.data;
        if (data?.status === 'success' && data.currency === donation.currency && Number(data.amount) >= Math.round(Number(donation.amount) * 100)) {
          await pool.query("UPDATE donations SET status='successful', provider_transaction_id=$2, updated_at=NOW() WHERE id=$1", [donation.id, String(data.id)]);
        }
      } else {
        const lookup = await pool.query('SELECT provider_transaction_id FROM donations WHERE id=$1', [donation.id]);
        const transactionId = lookup.rows[0]?.provider_transaction_id;
        if (!transactionId) return res.json({ reference, status: donation.status });
        verified = await providerRequest(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`, process.env.FLUTTERWAVE_SECRET_KEY, null, 'GET');
        const data = verified.data;
        if (data?.status === 'successful' && data.currency === donation.currency && Number(data.amount) >= Number(donation.amount)) {
          await pool.query("UPDATE donations SET status='successful', updated_at=NOW() WHERE id=$1", [donation.id]);
        }
      }
      const latest = await pool.query('SELECT reference,status,amount,currency,frequency,provider FROM donations WHERE id=$1', [donation.id]);
      res.json(latest.rows[0]);
    } catch (error) {
      console.error('Donation verification failed:', error.message);
      res.status(502).json({ error: 'Could not verify this contribution yet.' });
    }
  });

  limiter.post('/cancel', async (req, res) => {
    try {
      const reference = String(req.body?.reference || '').trim();
      const email = String(req.body?.email || '').trim().toLowerCase();
      if (!reference || !email) return res.status(400).json({ error: 'Enter the contribution reference and donor email.' });
      const result = await pool.query('SELECT * FROM donations WHERE reference=$1 AND donor_email=$2 AND frequency=\'monthly\'', [reference, email]);
      const donation = result.rows[0];
      if (!donation) return res.status(404).json({ error: 'No monthly contribution matches those details.' });
      if (donation.status === 'cancelled') return res.json({ message: 'This monthly contribution is already cancelled.' });
      if (donation.provider === 'paystack') {
        if (!donation.provider_subscription_code || !donation.provider_email_token) {
          return res.status(409).json({ error: 'The provider has not confirmed the subscription yet. Please retry after the first successful monthly payment.' });
        }
        await providerRequest('https://api.paystack.co/subscription/disable', process.env.PAYSTACK_SECRET_KEY, {
          code: donation.provider_subscription_code,
          token: donation.provider_email_token
        });
      } else {
        if (!donation.provider_subscription_id) {
          return res.status(409).json({ error: 'The provider has not confirmed the subscription yet. Please retry after the first successful monthly payment.' });
        }
        await providerRequest(`https://api.flutterwave.com/v3/subscriptions/${encodeURIComponent(donation.provider_subscription_id)}/cancel`, process.env.FLUTTERWAVE_SECRET_KEY, null, 'PUT');
      }
      await pool.query("UPDATE donations SET status='cancelled', updated_at=NOW() WHERE id=$1", [donation.id]);
      res.json({ message: 'Your monthly contribution cancellation request was sent to the payment provider.' });
    } catch (error) {
      console.error('Donation cancellation failed:', error.message);
      res.status(502).json({ error: 'Could not cancel the monthly contribution. Please contact support.' });
    }
  });


  router.post('/webhooks/paystack', async (req, res) => {
    try {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      const signature = req.get('x-paystack-signature');
      const digest = secret ? crypto.createHmac('sha512', secret).update(req.rawBody || Buffer.from(JSON.stringify(req.body))).digest('hex') : '';
      if (!safeEqual(signature, digest)) return res.status(401).end();
      const { event, data } = req.body || {};
      if (event === 'charge.success' && data?.reference) {
        await pool.query(
          `UPDATE donations SET status='successful', provider_transaction_id=$2, updated_at=NOW() WHERE reference=$1 AND provider='paystack' AND currency=$3 AND amount <= $4`,
          [String(data.reference), String(data.id || ''), String(data.currency || ''), Number(data.amount || 0) / 100]
        );
      }
      if (event === 'subscription.create' && data?.subscription_code) {
        await pool.query(
          `UPDATE donations SET provider_subscription_code=$2, provider_email_token=$3, updated_at=NOW()
           WHERE provider='paystack' AND frequency='monthly' AND donor_email=$1 AND provider_plan_id=$4`,
          [String(data.customer?.email || '').toLowerCase(), String(data.subscription_code), String(data.email_token || ''), String(data.plan?.plan_code || data.plan?.id || '')]
        );
      }
      if (event === 'subscription.disable' || event === 'subscription.not_renew') {
        const code = String(data?.subscription_code || '');
        if (code) await pool.query("UPDATE donations SET status='cancelled', updated_at=NOW() WHERE provider='paystack' AND provider_subscription_code=$1", [code]);
      }
      if (event === 'invoice.payment_failed') {
        const code = String(data?.subscription?.subscription_code || data?.subscription_code || '');
        if (code) await pool.query("UPDATE donations SET status='failed', updated_at=NOW() WHERE provider='paystack' AND provider_subscription_code=$1", [code]);
      }
      return res.sendStatus(200);
    } catch (error) {
      console.error('Paystack webhook processing failed:', error.message);
      return res.sendStatus(500);
    }
  });

  router.post('/webhooks/flutterwave', async (req, res) => {
    try {
      const secretHash = process.env.FLUTTERWAVE_SECRET_HASH;
      if (!secretHash || !safeEqual(req.get('verif-hash'), secretHash)) return res.status(401).end();
      const data = req.body?.data || {};
      if (req.body?.event === 'charge.completed' && data.id && data.tx_ref) {
        const verified = await providerRequest(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(data.id)}/verify`, process.env.FLUTTERWAVE_SECRET_KEY, null, 'GET');
        const tx = verified.data;
        if (tx?.status === 'successful' && tx.tx_ref === data.tx_ref) {
          let subscriptionId = tx.subscription_id ? String(tx.subscription_id) : null;
          const donationResult = await pool.query(
            `SELECT id, frequency, provider_plan_id, donor_email FROM donations WHERE reference=$1 AND provider='flutterwave' AND currency=$2 AND amount <= $3`,
            [String(tx.tx_ref), String(tx.currency), Number(tx.amount)]
          );
          const donation = donationResult.rows[0];
          if (donation?.frequency === 'monthly' && !subscriptionId && donation.provider_plan_id) {
            try {
              const subscriptions = await providerRequest(`https://api.flutterwave.com/v3/subscriptions?email=${encodeURIComponent(donation.donor_email)}`, process.env.FLUTTERWAVE_SECRET_KEY, null, 'GET');
              const match = (subscriptions.data || []).find(item => String(item.plan) === String(donation.provider_plan_id) && String(item.status).toLowerCase() === 'active');
              if (match?.id) subscriptionId = String(match.id);
            } catch (lookupError) {
              console.error('Flutterwave subscription lookup deferred:', lookupError.message);
            }
          }
          await pool.query(
            `UPDATE donations SET status='successful', provider_transaction_id=$2,
             provider_subscription_id=COALESCE($3, provider_subscription_id), updated_at=NOW()
             WHERE reference=$1 AND provider='flutterwave' AND currency=$4 AND amount <= $5`,
            [String(tx.tx_ref), String(tx.id), subscriptionId, String(tx.currency), Number(tx.amount)]
          );
        }
      }
      if (req.body?.event === 'subscription.cancelled' && data.id) {
        await pool.query("UPDATE donations SET status='cancelled', updated_at=NOW() WHERE provider='flutterwave' AND provider_subscription_id=$1", [String(data.id)]);
      }
      return res.sendStatus(200);
    } catch (error) {
      console.error('Flutterwave webhook processing failed:', error.message);
      return res.sendStatus(500);
    }
  });

  router.use(limiter);
  return router;
}
