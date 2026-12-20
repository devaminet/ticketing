import Link from 'next/link';
import Router from 'next/router';
import useRequest from '../../hooks/use-request';
import { Art, Errors } from '../../components/ui';
import { longDate, money } from '../../lib/format';

const TicketShow = ({ ticket, currentUser, notFound }) => {
  const { doRequest, errors, loading } = useRequest({
    url: '/api/orders',
    method: 'post',
    body: { ticketId: ticket?.id },
    onSuccess: (order) => Router.push('/orders/[orderId]', `/orders/${order.id}`),
  });

  if (notFound) {
    return (
      <main className="page center-msg">
        <h1>Ticket not found</h1>
        <p className="lead">It may have been sold or removed.</p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 24 }}>
          Browse tickets
        </Link>
      </main>
    );
  }

  const isOwner = currentUser && currentUser.id === ticket.userId;
  const reserved = Boolean(ticket.orderId);
  const when = longDate(ticket.date);

  let action;
  if (!currentUser) {
    action = (
      <Link
        href={`/auth/signin?next=${encodeURIComponent(`/tickets/${ticket.id}`)}`}
        className="btn btn-primary btn-lg"
      >
        Sign in to purchase
      </Link>
    );
  } else if (isOwner) {
    action = (
      <button className="btn btn-ghost btn-lg" disabled>
        This is your listing
      </button>
    );
  } else {
    action = (
      <button
        className="btn btn-primary btn-lg"
        onClick={() => doRequest()}
        disabled={loading || reserved}
      >
        {reserved ? 'Currently reserved' : loading ? 'Reserving…' : 'Purchase ticket'}
      </button>
    );
  }

  return (
    <main className="page">
      <div className="crumbs">
        <Link href="/">Browse</Link>
        {ticket.category && <>&nbsp;›&nbsp; {ticket.category}</>}
        &nbsp;›&nbsp; <span className="cur">{ticket.title}</span>
      </div>

      <div className="detail">
        <div>
          <Art ticket={ticket} className="hero" />
          <h1 style={{ marginTop: 26 }}>{ticket.title}</h1>
          {(when || ticket.venue) && (
            <div className="facts">
              {when && <span>📅 {when}</span>}
              {ticket.venue && <span>📍 {ticket.venue}</span>}
            </div>
          )}
          {ticket.description && <p className="desc">{ticket.description}</p>}
        </div>

        <div className="card buy">
          <div className="eyebrow">Price</div>
          <div className="big-price">{money(ticket.price)}</div>
          <div style={{ marginTop: 8 }}>
            {reserved ? (
              <span className="pill pill-warn">● Reserved</span>
            ) : (
              <span className="pill pill-ok">● Available now</span>
            )}
          </div>
          <div className="divider" />
          <div className="line-item">
            <span className="muted">Ticket price</span>
            <span>{money(ticket.price)}</span>
          </div>
          <div className="line-item">
            <span className="muted">Service fee</span>
            <span>{money(0)}</span>
          </div>
          <div className="line-item total">
            <span>Total</span>
            <span>{money(ticket.price)}</span>
          </div>

          <Errors errors={errors} />
          {action}
          <p className="note">
            The ticket is held for you for 15 minutes
            <br />
            while you complete payment.
          </p>

          <div className="seller">
            <div className="avatar blue">✓</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>
                {isOwner ? 'Listed by you' : 'Verified seller'}
              </div>
              <div className="muted" style={{ fontSize: 13 }}>
                Payment is only released once the order completes
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

TicketShow.getInitialProps = async (context, client) => {
  const { ticketId } = context.query;
  try {
    const { data } = await client.get(`/api/tickets/${ticketId}`);
    return { ticket: data };
  } catch (err) {
    if (context.res) context.res.statusCode = 404;
    return { notFound: true };
  }
};

export default TicketShow;
