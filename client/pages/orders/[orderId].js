import { useState } from 'react';
import useNow from '../../hooks/use-now';
import Link from 'next/link';
import Router from 'next/router';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import useRequest from '../../hooks/use-request';
import { Art, Errors } from '../../components/ui';
import { clock, money, shortDate, shortId } from '../../lib/format';
import { requireUser } from '../../lib/redirect';

// Publishable key for the same Stripe account as the payments service's STRIPE_KEY.
const STRIPE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_STRIPE_KEY || 'pk_test_JMdyKVvf8EGTB0Fl28GsN7YY';

const HOLD_SECONDS = 15 * 60;

const ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '15px',
      color: '#14161f',
      fontFamily: 'Inter, -apple-system, Segoe UI, sans-serif',
      '::placeholder': { color: '#8a8d9e' },
    },
    invalid: { color: '#c0262d' },
  },
};


const CardField = ({ label, children }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div
        className={`input stripe-input${focused ? ' focus' : ''}`}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {children}
      </div>
    </div>
  );
};

const PaymentForm = ({ order, currentUser, disabled, stripeFailed }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [name, setName] = useState('');
  const [cardError, setCardError] = useState(null);
  const [tokenizing, setTokenizing] = useState(false);

  const { doRequest, errors, loading } = useRequest({
    url: '/api/payments',
    method: 'post',
    body: { orderId: order.id },
    onSuccess: () => Router.push(`/orders?paid=${order.id}`),
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setCardError(null);
    setTokenizing(true);
    const { token, error } = await stripe.createToken(elements.getElement(CardNumberElement), {
      name: name.trim() || undefined,
    });
    setTokenizing(false);

    if (error) {
      setCardError([error.message]);
      return;
    }
    await doRequest({ token: token.id });
  };

  const busy = tokenizing || loading;

  return (
    <form className="card pay" onSubmit={onSubmit}>
      <h2>Payment details</h2>

      <div className="field">
        <label className="label" htmlFor="email">Email</label>
        <input id="email" className="input" value={currentUser.email} readOnly />
      </div>

      <CardField label="Card number">
        <CardNumberElement options={{ ...ELEMENT_OPTIONS, showIcon: true }} />
      </CardField>

      <div className="grid-2">
        <CardField label="Expiry">
          <CardExpiryElement options={ELEMENT_OPTIONS} />
        </CardField>
        <CardField label="CVC">
          <CardCvcElement options={ELEMENT_OPTIONS} />
        </CardField>
      </div>

      <div className="field">
        <label className="label" htmlFor="name">Name on card</label>
        <input
          id="name"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="cc-name"
        />
      </div>

      <Errors
        errors={
          stripeFailed
            ? ['The payment form could not load. Check your connection or disable ad blockers, then refresh.']
            : cardError || errors
        }
      />

      <button className="btn btn-primary btn-lg" style={{ marginTop: 6 }} disabled={disabled || busy || !stripe}>
        {busy ? 'Processing…' : `Pay ${money(order.ticket.price)}`}
      </button>
      <p className="note">🔒 Payments are encrypted and processed securely.</p>
    </form>
  );
};

const OrderShow = ({ order, currentUser, notFound, renderedAt }) => {
  const [stripeFailed, setStripeFailed] = useState(false);
  const [stripePromise] = useState(() =>
    typeof window !== 'undefined'
      ? loadStripe(STRIPE_PUBLISHABLE_KEY).catch(() => {
          setStripeFailed(true);
          return null;
        })
      : null
  );
  const now = useNow(renderedAt);
  const secondsLeft = Math.round((new Date(order?.expiresAt) - now) / 1000);

  if (notFound) {
    return (
      <main className="page center-msg">
        <h1>Order not found</h1>
        <Link href="/orders" className="btn btn-primary" style={{ marginTop: 24 }}>
          Back to my orders
        </Link>
      </main>
    );
  }

  const ticket = order.ticket || {};
  const complete = order.status === 'complete';
  const cancelled = order.status === 'cancelled';
  const expired = !complete && (cancelled || secondsLeft <= 0);
  const progress = Math.max(0, Math.min(100, (secondsLeft / HOLD_SECONDS) * 100));

  let statusCard;
  if (complete) {
    statusCard = (
      <div className="card timer" style={{ background: 'var(--ok-bg)', borderColor: '#bdebd8', color: 'var(--ok)' }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>✓ Payment received</div>
        <div className="clock" style={{ fontSize: 34 }}>Order complete</div>
        <p>The ticket is now yours. You'll find it under My orders.</p>
      </div>
    );
  } else if (expired) {
    statusCard = (
      <div className="card timer expired">
        <div style={{ fontSize: 14, fontWeight: 600 }}>⏱ Reservation ended</div>
        <div className="clock" style={{ fontSize: 34, color: 'var(--muted)' }}>Order expired</div>
        <p>The hold on this ticket ran out and it has been released to other buyers.</p>
      </div>
    );
  } else {
    statusCard = (
      <div className="card timer">
        <div style={{ fontSize: 14, fontWeight: 600 }}>⏱ Ticket reserved for you</div>
        <div className="clock">{clock(secondsLeft)}</div>
        <div className="bar">
          <div style={{ width: `${progress}%` }} />
        </div>
        <p>If payment isn't completed in time, the order expires and the ticket is released.</p>
      </div>
    );
  }

  return (
    <main className="page">
      <div className="checkout">
        <div>
          <h1>{complete ? 'Order complete' : 'Complete your order'}</h1>
          <p className="lead">Order {shortId(order.id)}</p>

          {statusCard}

          <div className="card order-line">
            <Art ticket={ticket} showTag={false} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700 }}>{ticket.title}</div>
              <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                {shortDate(ticket.date) || 'Resale ticket'}
              </div>
            </div>
            <div className="price">{money(ticket.price)}</div>
          </div>

          {expired && (
            <Link href="/" className="btn btn-ghost" style={{ marginTop: 20 }}>
              Browse other tickets
            </Link>
          )}
        </div>

        {!complete && (
          <Elements stripe={stripePromise}>
            <PaymentForm
              order={order}
              currentUser={currentUser}
              disabled={expired}
              stripeFailed={stripeFailed}
            />
          </Elements>
        )}
      </div>
    </main>
  );
};

OrderShow.getInitialProps = async (context, client, currentUser) => {
  const redirected = requireUser(context, currentUser);
  if (redirected) return redirected;

  const { orderId } = context.query;
  try {
    const { data } = await client.get(`/api/orders/${orderId}`);
    return { order: data, renderedAt: Date.now() };
  } catch (err) {
    if (context.res) context.res.statusCode = 404;
    return { notFound: true };
  }
};

export default OrderShow;
