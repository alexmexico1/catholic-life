import express from 'express';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';

const CURRENCIES = new Set(['NGN', 'USD']);
const PROVIDERS = new Set(['paystack', 'flutterwave', 'monnify']);
const PURPOSES = new Set(['operations', 'programmes', 'charitable_assistance']);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function paymentEnabled(_req, res, next) {
  if (process.env.PAYMENTS_ENABLED !== 'true') {
    return res.status(503).json({ error: 'Online contributions are not enabled yet.' });
  }
  next();
}

async function providerRequest(url, secret, body, method = 'POST') {
  if (!secret) throw Object.assign(new Error('Payment provider is not configured.'), { status: 503 });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${secret}`,
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.status === false || payload.status === 'error') {
      throw Object.assign(new Error(payload.message || 'Payment provider request failed.'), { status: 502 });
    }
    return payload;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw Object.assign(new Error('Payment provider timed out. Please check the contribution status before trying again.'), { status: 504 });
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}


async function monnifyAccessToken() {
  const apiKey = process.env.MONNIFY_API_KEY;
  const secretKey = process.env.MONNIFY_SECRET_KEY;
  if (!apiKey || !secretKey || !process.env.MONNIFY_CONTRACT_CODE) {
    throw Object.assign(new Error('Monnify is not configured on the server.'), { status: 503 });
  }
  const baseUrl = process.env.MONNIFY_BASE_URL ||
    (process.env.MONNIFY_ENVIRONMENT === 'live' ? 'https://api.monnify.com' : 'https://sandbox.monnify.com');
  const credentials = Buffer.from(`${apiKey}:${secretKey}`).toString('base64');
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { Authorization: `Basic ${credentials}`, Accept: 'application/json' }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.requestSuccessful || !payload.responseBody?.accessToken) {
    throw Object.assign(new Error('Monnify authentication failed.'), { status: 502 });
  }
  return { token: payload.responseBody.accessToken, baseUrl, secretKey };
}

async function monnifyRequest(path, token, baseUrl, body, method = 'POST') {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.requestSuccessful) {
    throw Object.assign(new Error(payload.responseMessage || 'Monnify request failed.'), { status: 502 });
  }
  return payload.responseBody;
}

async function verifyMonnifyPayment(reference) {
  const auth = await monnifyAccessToken();
  const query = new URLSearchParams({ paymentReference: reference });
  return monnifyRequest(
    `/api/v2/merchant/transactions/query?${query.toString()}`,
    auth.token, auth.baseUrl, null, 'GET'
  );
}

function makeReference(prefix) {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(10).toString('hex')}`;
}

function validAmount(value) {
  return Number.isFinite(value) && value >= 1 && value <= 10000000 &&
    Math.round(value * 100) === value * 100;
}

function paymentMatches(donation, currency, majorAmount) {
  // Provider fees/rounding must never be silently treated as part of the donation.
  return String(currency).toUpperCase() === donation.currency &&
    Math.abs(Number(majorAmount) - Number(donation.amount)) < 0.01;
}

async function saveFlutterwaveSubscription(pool, donation, transactionId) {
  if (donation.frequency !== 'monthly' || !donation.provider_plan_id) return;

  const secret = process.env.FLUTTERWAVE_SECRET_KEY;
  const params = new URLSearchParams({
    email: donation.donor_email,
    transaction_id: String(transactionId),
    plan: String(donation.provider_plan_id),
    status: 'active'
  });

  try {
    const result = await providerRequest(
      `https://api.flutterwave.com/v3/subscriptions?${params.toString()}`,
      secret,
      null,
      'GET'
    );

    const subscription = (Array.isArray(result.data) ? result.data : []).find(item =>
      String(item.customer?.customer_email || '').toLowerCase() === donation.donor_email.toLowerCase() &&
      String(item.plan) === String(donation.provider_plan_id) &&
      String(item.status).toLowerCase() === 'active'
    );

    if (subscription?.id) {
      await pool.query(
        `UPDATE donations SET provider_subscription_id=$2, updated_at=NOW() WHERE id=$1`,
        [donation.id, String(subscription.id)]
      );
    }
  } catch (error) {
    // Payment success must not be rolled back because subscription lookup is temporarily unavailable.
    console.error('Flutterwave subscription lookup failed:', error.message);
  }
}

async function markSuccessful(pool, donation, transactionId) {
  await pool.query(
    `UPDATE donations
       SET status='successful',
           provider_transaction_id=COALESCE($2, provider_transaction_id),
           updated_at=NOW()
     WHERE id=$1 AND status <> 'cancelled'`,
    [donation.id, transactionId ? String(transactionId) : null]
  );
}

export default function paymentRouter(pool) {
  const router = express.Router();
  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many payment requests. Please wait and try again.' }
  });
  const readLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  });

  router.post('/initialize', writeLimiter, paymentEnabled, async (req, res) => {
    let donationId;
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const name = String(req.body?.name || '').trim().slice(0, 120);
      const provider = String(req.body?.provider || '').toLowerCase();
      const currency = String(req.body?.currency || '').toUpperCase();
      const frequency = String(req.body?.frequency || 'once').toLowerCase();
      const purpose = String(req.body?.purpose || 'operations');
      const amount = Number(req.body?.amount);

      if (!emailPattern.test(email) || email.length > 255) return res.status(400).json({ error: 'Enter a valid email address.' });
      if (!PROVIDERS.has(provider)) return res.status(400).json({ error: 'Choose Paystack, Flutterwave or Monnify.' });
      if (provider === 'monnify' && frequency !== 'once') return res.status(400).json({ error: 'Monthly contributions are not available through Monnify. Choose a card-based provider for monthly giving.' });
      if (!CURRENCIES.has(currency)) return res.status(400).json({ error: 'Choose NGN or USD.' });
      if (!['once', 'monthly'].includes(frequency)) return res.status(400).json({ error: 'Choose one-time or monthly.' });
      if (!PURPOSES.has(purpose)) return res.status(400).json({ error: 'Choose a valid contribution purpose.' });
      if (!validAmount(amount)) return res.status(400).json({ error: 'Enter a valid amount with no more than two decimal places.' });

      const secret = provider === 'paystack' ? process.env.PAYSTACK_SECRET_KEY :
        provider === 'flutterwave' ? process.env.FLUTTERWAVE_SECRET_KEY : null;
      if (provider !== 'monnify' && !secret) return res.status(503).json({ error: `${provider} is not configured on the server.` });

      const reference = makeReference(provider === 'paystack' ? 'CLPS' : provider === 'flutterwave' ? 'CLFW' : 'CLMN');
      const inserted = await pool.query(
        `INSERT INTO donations(reference, donor_name, donor_email, amount, currency, provider, frequency, purpose, status)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,'initializing')
         RETURNING id`,
        [reference, name || null, email, amount, currency, provider, frequency, purpose]
      );
      donationId = inserted.rows[0].id;

      let checkoutUrl;
      let providerPlanId = null;

      if (provider === 'paystack') {
        let planCode;
        if (frequency === 'monthly') {
          const plan = await providerRequest('https://api.paystack.co/plan', secret, {
            name: `Catholic Life monthly ${currency} ${amount} ${reference.slice(-8)}`,
            interval: 'monthly',
            amount: Math.round(amount * 100),
            currency
          });
          planCode = plan.data?.plan_code;
          if (!planCode) throw new Error('Paystack did not return a plan code.');
          providerPlanId = String(planCode);
        }
        const initialized = await providerRequest('https://api.paystack.co/transaction/initialize', secret, {
          email,
          amount: String(Math.round(amount * 100)),
          currency,
          reference,
          callback_url: process.env.PAYSTACK_CALLBACK_URL || undefined,
          ...(planCode ? { plan: planCode } : {}),
          metadata: { donation_id: String(donationId), purpose, frequency }
        });
        checkoutUrl = initialized.data?.authorization_url;
      } else if (provider === 'flutterwave') {
        if (frequency === 'monthly') {
          // Flutterwave recurring plans are card subscriptions. Do not offer bank transfer/USSD here.
          const plan = await providerRequest('https://api.flutterwave.com/v3/payment-plans', secret, {
            name: `Catholic Life monthly ${currency} ${amount} ${reference.slice(-8)}`,
            amount,
            currency,
            interval: 'monthly'
          });
          providerPlanId = plan.data?.id ? String(plan.data.id) : null;
          if (!providerPlanId) throw new Error('Flutterwave did not return a payment plan ID.');
        }
        const initialized = await providerRequest('https://api.flutterwave.com/v3/payments', secret, {
          tx_ref: reference,
          amount,
          currency,
          redirect_url: process.env.FLUTTERWAVE_REDIRECT_URL || process.env.PAYSTACK_CALLBACK_URL,
          payment_options: frequency === 'monthly'
            ? 'card'
            : currency === 'NGN'
              ? 'card,banktransfer,ussd,opay,nqr,enaira,account,internetbanking'
              : 'card',
          customer: { email, name: name || 'Catholic Life supporter' },
          customizations: {
            title: 'Catholic Life contribution',
            description: purpose.replaceAll('_', ' '),
            logo: process.env.CATHOLIC_LIFE_LOGO_URL || undefined
          },
          ...(providerPlanId ? { payment_plan: Number(providerPlanId) } : {}),
          meta: { donation_id: String(donationId), purpose, frequency }
        });
        checkoutUrl = initialized.data?.link;
      } else {
        const auth = await monnifyAccessToken();
        const methods = currency === 'NGN'
          ? ['CARD', 'ACCOUNT_TRANSFER', 'USSD', 'PHONE_NUMBER', 'PAY_WITH_BANK']
          : ['CARD'];
        const initialized = await monnifyRequest(
          '/api/v1/merchant/transactions/init-transaction',
          auth.token,
          auth.baseUrl,
          {
            amount,
            customerEmail: email,
            paymentReference: reference,
            paymentDescription: `Catholic Life contribution: ${purpose.replaceAll('_', ' ')}`,
            currencyCode: currency,
            contractCode: process.env.MONNIFY_CONTRACT_CODE,
            redirectUrl: process.env.MONNIFY_REDIRECT_URL || process.env.FLUTTERWAVE_REDIRECT_URL,
            paymentMethods: methods,
            metadata: { donorName: name, purpose, frequency, donationId: String(donationId) }
          }
        );
        checkoutUrl = initialized.checkoutUrl;
      }

      if (!checkoutUrl || !/^https:\/\//i.test(checkoutUrl)) {
        throw new Error('The payment provider did not return a valid secure checkout link.');
      }

      await pool.query(
        `UPDATE donations SET status='pending', provider_plan_id=$2, updated_at=NOW() WHERE id=$1`,
        [donationId, providerPlanId]
      );
      res.status(201).json({ reference, checkout_url: checkoutUrl, provider, frequency, amount, currency });
    } catch (error) {
      if (donationId) {
        await pool.query(
          `UPDATE donations SET status='failed', updated_at=NOW() WHERE id=$1 AND status='initializing'`,
          [donationId]
        ).catch(() => {});
      }
      console.error('Donation initialization failed:', error.message);
      res.status(error.status || 502).json({
        error: error.status ? error.message : 'Could not start the contribution. Please try again.'
      });
    }
  });

  router.get('/callback', async (req, res) => {
    const reference = String(req.query.reference || req.query.tx_ref || req.query.paymentReference || '')
      .replace(/[^a-zA-Z0-9._=-]/g, '').slice(0, 100);
    const transactionId = String(req.query.transaction_id || '').replace(/[^0-9]/g, '').slice(0, 30);
    const providerStatus = String(req.query.status || req.query.paymentStatus || '').toLowerCase();

    if (reference.startsWith('CLMN-')) {
      try {
        const found = await pool.query(
          `SELECT * FROM donations WHERE reference=$1 AND provider='monnify'`,
          [reference]
        );
        const donation = found.rows[0];
        if (donation && donation.status !== 'cancelled') {
          const tx = await verifyMonnifyPayment(reference);
          if (tx?.paymentStatus === 'PAID' &&
              tx.paymentReference === reference &&
              String(tx.currencyCode).toUpperCase() === donation.currency &&
              Math.abs(Number(tx.amountPaid) - Number(donation.amount)) < 0.01) {
            await markSuccessful(pool, donation, tx.transactionReference);
          }
        }
      } catch (error) {
        console.error('Monnify callback verification failed:', error.message);
      }
    }

    if (reference && transactionId && providerStatus === 'successful') {
      try {
        const found = await pool.query(
          `SELECT * FROM donations WHERE reference=$1 AND provider='flutterwave'`,
          [reference]
        );
        const donation = found.rows[0];

        if (donation && donation.status !== 'cancelled') {
          const verified = await providerRequest(
            `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`,
            process.env.FLUTTERWAVE_SECRET_KEY,
            null,
            'GET'
          );
          const tx = verified.data;

          if (tx?.status === 'successful' &&
              String(tx.id) === transactionId &&
              tx.tx_ref === reference &&
              paymentMatches(donation, tx.currency, Number(tx.amount))) {
            await markSuccessful(pool, donation, tx.id);
            await saveFlutterwaveSubscription(pool, donation, tx.id);
          }
        }
      } catch (error) {
        console.error('Flutterwave callback verification failed:', error.message);
      }
    }

    res.type('html').send(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Catholic Life contribution</title></head><body style="font-family:Arial,sans-serif;padding:32px;max-width:560px;margin:auto;color:#28151D"><h2>Payment return received</h2><p>Your payment has been checked where provider details were available. Return to the Catholic Life app and select Check payment status.</p><p>Reference: <strong>${reference || 'Not supplied'}</strong></p><p>Do not make another payment while this one is being confirmed.</p></body></html>`);
  });

  router.get('/verify/:reference', readLimiter, paymentEnabled, async (req, res) => {
    try {
      const reference = String(req.params.reference || '');
      if (!/^(CLPS|CLFW|CLMN)-[A-Za-z0-9-]{10,90}$/.test(reference)) {
        return res.status(400).json({ error: 'Invalid contribution reference.' });
      }
      const found = await pool.query('SELECT * FROM donations WHERE reference=$1', [reference]);
      const donation = found.rows[0];
      if (!donation) return res.status(404).json({ error: 'Contribution reference not found.' });
      if (donation.status === 'cancelled') return res.json({ reference, status: 'cancelled' });

      if (donation.provider === 'paystack') {
        const verified = await providerRequest(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
          process.env.PAYSTACK_SECRET_KEY, null, 'GET'
        );
        const tx = verified.data;
        if (tx?.status === 'success' && tx.reference === reference &&
            paymentMatches(donation, tx.currency, Number(tx.amount) / 100)) {
          await markSuccessful(pool, donation, tx.id);
        } else if (tx?.status === 'failed') {
          await pool.query(`UPDATE donations SET status='failed', updated_at=NOW() WHERE id=$1 AND status='pending'`, [donation.id]);
        }
      } else if (donation.provider === 'monnify') {
        const tx = await verifyMonnifyPayment(reference);
        if (tx?.paymentStatus === 'PAID' && tx.paymentReference === reference &&
            String(tx.currencyCode).toUpperCase() === donation.currency &&
            Math.abs(Number(tx.amountPaid) - Number(donation.amount)) < 0.01) {
          await markSuccessful(pool, donation, tx.transactionReference);
        } else if (['FAILED', 'EXPIRED', 'REVERSED'].includes(tx?.paymentStatus)) {
          await pool.query(`UPDATE donations SET status='failed', updated_at=NOW() WHERE id=$1 AND status='pending'`, [donation.id]);
        }
      } else if (donation.provider_transaction_id) {
        const verified = await providerRequest(
          `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(donation.provider_transaction_id)}/verify`,
          process.env.FLUTTERWAVE_SECRET_KEY, null, 'GET'
        );
        const tx = verified.data;
        if (tx?.status === 'successful' && tx.tx_ref === reference &&
            paymentMatches(donation, tx.currency, Number(tx.amount))) {
          await markSuccessful(pool, donation, tx.id);
        } else if (tx?.status === 'failed') {
          await pool.query(`UPDATE donations SET status='failed', updated_at=NOW() WHERE id=$1 AND status='pending'`, [donation.id]);
        }
      }
      const latest = await pool.query(
        'SELECT reference,status,amount,currency,frequency,provider FROM donations WHERE id=$1',
        [donation.id]
      );
      res.json(latest.rows[0]);
    } catch (error) {
      console.error('Donation verification failed:', error.message);
      res.status(502).json({ error: 'Could not verify this contribution yet. Try again shortly.' });
    }
  });

  router.post('/cancel', writeLimiter, paymentEnabled, async (req, res) => {
    try {
      const reference = String(req.body?.reference || '').trim();
      const email = String(req.body?.email || '').trim().toLowerCase();
      if (!reference || !emailPattern.test(email)) {
        return res.status(400).json({ error: 'Enter the contribution reference and valid donor email.' });
      }
      const result = await pool.query(
        `SELECT * FROM donations WHERE reference=$1 AND donor_email=$2 AND frequency='monthly'`,
        [reference, email]
      );
      const donation = result.rows[0];
      if (!donation) return res.status(404).json({ error: 'No monthly contribution matches those details.' });
      if (donation.status === 'cancelled') return res.json({ message: 'This monthly contribution is already cancelled.' });

      if (donation.provider === 'paystack') {
        if (!donation.provider_subscription_code || !donation.provider_email_token) {
          return res.status(409).json({ error: 'The provider has not confirmed this subscription yet. Try again after confirmation.' });
        }
        await providerRequest('https://api.paystack.co/subscription/disable', process.env.PAYSTACK_SECRET_KEY, {
          code: donation.provider_subscription_code,
          token: donation.provider_email_token
        });
      } else {
        if (!donation.provider_subscription_id) {
          return res.status(409).json({ error: 'The provider has not confirmed this subscription yet. Try again after confirmation.' });
        }
        await providerRequest(
          `https://api.flutterwave.com/v3/subscriptions/${encodeURIComponent(donation.provider_subscription_id)}/cancel`,
          process.env.FLUTTERWAVE_SECRET_KEY, null, 'PUT'
        );
      }
      // Do not mark cancelled until provider accepts the cancellation request.
      await pool.query(`UPDATE donations SET status='cancelled', updated_at=NOW() WHERE id=$1`, [donation.id]);
      res.json({ message: 'The cancellation request was accepted by the payment provider.' });
    } catch (error) {
      console.error('Donation cancellation failed:', error.message);
      res.status(error.status || 502).json({ error: 'Could not cancel the monthly contribution. Please contact support.' });
    }
  });

  router.post('/webhooks/paystack', async (req, res) => {
    try {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
      const rawBody = req.rawBody;
      if (!rawBody) return res.sendStatus(400);

      let validSignature = false;
      const modernHeader = req.get('paystack-signature');

      if (modernHeader && webhookSecret) {
        const parts = modernHeader.split(',');
        const timestampPart = parts.find(part => part.trim().startsWith('t='));
        const timestamp = timestampPart?.trim().slice(2);
        const timestampNumber = Number(timestamp);
        const now = Math.floor(Date.now() / 1000);

        if (timestamp && Number.isFinite(timestampNumber) &&
            Math.abs(now - timestampNumber) <= 300) {
          const expected = crypto.createHmac('sha512', webhookSecret)
            .update(`${timestamp}.`)
            .update(rawBody)
            .digest('hex');

          const signatures = parts
            .filter(part => part.trim().startsWith('v1='))
            .map(part => part.trim().slice(3))
            .map(value => value.includes(':') ? value.slice(value.indexOf(':') + 1) : value);

          validSignature = signatures.some(signature =>
            /^[0-9a-f]{128}$/i.test(signature) &&
            safeEqual(signature.toLowerCase(), expected)
          );
        }
      }

      // Backward compatibility while Paystack still sends the legacy header.
      if (!validSignature) {
        const legacySignature = req.get('x-paystack-signature');
        if (legacySignature && secret) {
          const expected = crypto.createHmac('sha512', secret)
            .update(rawBody)
            .digest('hex');
          validSignature = /^[0-9a-f]{128}$/i.test(legacySignature) &&
            safeEqual(legacySignature.toLowerCase(), expected);
        }
      }

      if (!validSignature) return res.sendStatus(401);

      const { event, data } = req.body || {};
      if (event === 'charge.success' && data?.reference) {
        const found = await pool.query(
          `SELECT * FROM donations WHERE reference=$1 AND provider='paystack'`,
          [String(data.reference)]
        );
        const donation = found.rows[0];
        if (donation && paymentMatches(donation, data.currency, Number(data.amount) / 100)) {
          // Re-verify with Paystack before recording success.
          const verified = await providerRequest(
            `https://api.paystack.co/transaction/verify/${encodeURIComponent(donation.reference)}`,
            secret, null, 'GET'
          );
          const tx = verified.data;
          if (tx?.status === 'success' && tx.reference === donation.reference &&
              paymentMatches(donation, tx.currency, Number(tx.amount) / 100)) {
            await markSuccessful(pool, donation, tx.id);
          }
        }
      }

      if (event === 'subscription.create' && data?.subscription_code) {
        const email = String(data.customer?.email || '').toLowerCase();
        const planCode = String(data.plan?.plan_code || data.plan?.id || '');
        // Bind only one unbound matching record. Never bulk-update every donation for this email/plan.
        await pool.query(
          `UPDATE donations SET provider_subscription_code=$1, provider_email_token=$2, updated_at=NOW()
           WHERE id=(
             SELECT id FROM donations
             WHERE provider='paystack' AND frequency='monthly' AND donor_email=$3
               AND provider_plan_id=$4 AND provider_subscription_code IS NULL
             ORDER BY created_at DESC LIMIT 1
           )`,
          [String(data.subscription_code), String(data.email_token || ''), email, planCode]
        );
      }

      if (event === 'subscription.disable' || event === 'subscription.not_renew') {
        const code = String(data?.subscription_code || '');
        if (code) await pool.query(
          `UPDATE donations SET status='cancelled', updated_at=NOW()
           WHERE provider='paystack' AND provider_subscription_code=$1`, [code]
        );
      }

      if (event === 'invoice.payment_failed') {
        const code = String(data?.subscription?.subscription_code || data?.subscription_code || '');
        if (code) await pool.query(
          `UPDATE donations SET status='failed', updated_at=NOW()
           WHERE provider='paystack' AND provider_subscription_code=$1`, [code]
        );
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
      if (!secretHash || !safeEqual(req.get('verif-hash'), secretHash)) return res.sendStatus(401);
      const data = req.body?.data || {};

      if (req.body?.event === 'charge.completed' && data.id && data.tx_ref) {
        const verified = await providerRequest(
          `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(data.id)}/verify`,
          process.env.FLUTTERWAVE_SECRET_KEY, null, 'GET'
        );
        const tx = verified.data;
        if (tx?.status === 'successful' && tx.tx_ref === String(data.tx_ref)) {
          const found = await pool.query(
            `SELECT * FROM donations WHERE reference=$1 AND provider='flutterwave'`,
            [String(tx.tx_ref)]
          );
          const donation = found.rows[0];
          if (donation && paymentMatches(donation, tx.currency, Number(tx.amount))) {
            await markSuccessful(pool, donation, tx.id);
            await saveFlutterwaveSubscription(pool, donation, tx.id);
          }
        }
      }

      if (req.body?.event === 'subscription.cancelled' && data.id) {
        await pool.query(
          `UPDATE donations SET status='cancelled', updated_at=NOW()
           WHERE provider='flutterwave' AND provider_subscription_id=$1`,
          [String(data.id)]
        );
      }
      return res.sendStatus(200);
    } catch (error) {
      console.error('Flutterwave webhook processing failed:', error.message);
      return res.sendStatus(500);
    }
  });


  router.post('/webhooks/monnify', async (req, res) => {
    try {
      const secret = process.env.MONNIFY_SECRET_KEY;
      const signature = req.get('monnify-signature');
      if (!secret || !signature || !req.rawBody) return res.sendStatus(401);
      const expected = crypto.createHmac('sha512', secret).update(req.rawBody).digest('hex');
      if (!safeEqual(signature.toLowerCase(), expected.toLowerCase())) return res.sendStatus(401);

      const event = req.body?.eventData || {};
      if (req.body?.eventType === 'SUCCESSFUL_TRANSACTION' && event.paymentReference) {
        const found = await pool.query(
          `SELECT * FROM donations WHERE reference=$1 AND provider='monnify'`,
          [String(event.paymentReference)]
        );
        const donation = found.rows[0];
        if (donation && donation.status !== 'cancelled') {
          const tx = await verifyMonnifyPayment(donation.reference);
          if (tx?.paymentStatus === 'PAID' &&
              tx.paymentReference === donation.reference &&
              String(tx.currencyCode).toUpperCase() === donation.currency &&
              Math.abs(Number(tx.amountPaid) - Number(donation.amount)) < 0.01) {
            await markSuccessful(pool, donation, tx.transactionReference);
          }
        }
      }
      return res.sendStatus(200);
    } catch (error) {
      console.error('Monnify webhook processing failed:', error.message);
      return res.sendStatus(500);
    }
  });

  return router;
}
