import Link from 'next/link';
import { useRouter } from 'next/router';
import { Art } from '../../components/ui';
import { clock, money, shortId } from '../../lib/format';
import { requireUser } from '../../lib/redirect';
import useNow from '../../hooks/use-now';


const statusOf = (order, now) => {
  if (order.status === 'complete') return 'complete';
  if (order.status === 'cancelled') return 'expired';
  const left = Math.round((new Date(order.expiresAt) - now) / 1000);
  return left > 0 ? 'awaiting' : 'expired';
};

const placedOn = (order) => {
  // Orders are created with a 15-minute hold, so expiresAt - 15m is when it was placed.
  const d = new Date(new Date(order.expiresAt).getTime() - 15 * 60 * 1000);
  return isNaN(d)
    ? ''
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
};

const OrderIndex = ({ orders = [], renderedAt }) => {
  const now = useNow(renderedAt);
  const { query } = useRouter();

  const sorted = [...orders].sort((a, b) => new Date(b.expiresAt) - new Date(a.expiresAt));
  const withStatus = sorted.map((o) => ({ ...o, view: statusOf(o, now) }));
  const completed = withStatus.filter((o) => o.view === 'complete');
  const awaiting = withStatus.filter((o) => o.view === 'awaiting');
  const spent = completed.reduce((sum, o) => sum + Number(o.ticket?.price || 0), 0);

  return (
    <main className="page">
      <h1>My orders</h1>
      <p className="lead">Track your purchases and their status.</p>

      {query.paid && (
        <div className="alert alert-ok" style={{ marginTop: 22, marginBottom: 0 }}>
          Payment received. Your order is being confirmed and will show as complete in a moment.
        </div>
      )}

      <div className="stats">
        <div className="card stat">
          <div className="muted" style={{ fontSize: 14 }}>Completed</div>
          <div className="n">{completed.length}</div>
        </div>
        <div className="card stat">
          <div className="muted" style={{ fontSize: 14 }}>Awaiting payment</div>
          <div className="n">{awaiting.length}</div>
        </div>
        <div className="card stat">
          <div className="muted" style={{ fontSize: 14 }}>Total spent</div>
          <div className="n">{money(spent)}</div>
        </div>
      </div>

      {withStatus.length === 0 ? (
        <div className="card empty">
          <h2>No orders yet</h2>
          <p className="muted">Tickets you buy will appear here.</p>
          <Link href="/" className="btn btn-primary">Browse tickets</Link>
        </div>
      ) : (
        <div className="card" style={{ marginTop: 24, overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Order</th>
                <th>Date</th>
                <th>Price</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {withStatus.map((order) => {
                const ticket = order.ticket || {};
                const left = Math.round((new Date(order.expiresAt) - now) / 1000);
                return (
                  <tr key={order.id}>
                    <td>
                      <div className="event-cell">
                        <Art ticket={ticket} showTag={false} />
                        {ticket.title}
                      </div>
                    </td>
                    <td className="muted">{shortId(order.id)}</td>
                    <td className="muted">{placedOn(order)}</td>
                    <td><b>{money(ticket.price)}</b></td>
                    <td>
                      {order.view === 'complete' && <span className="pill pill-ok">Complete</span>}
                      {order.view === 'awaiting' && (
                        <span className="pill pill-warn">Awaiting payment · {clock(left)}</span>
                      )}
                      {order.view === 'expired' && <span className="pill pill-grey">Expired</span>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {order.view === 'awaiting' && (
                        <Link href={`/orders/${order.id}`} className="btn btn-primary btn-sm">
                          Pay now
                        </Link>
                      )}
                      {order.view === 'complete' && (
                        <Link href={`/orders/${order.id}`} className="btn btn-ghost btn-sm">
                          View order
                        </Link>
                      )}
                      {order.view === 'expired' && (
                        <span className="muted" style={{ fontSize: 14 }}>Ticket released</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

OrderIndex.getInitialProps = async (context, client, currentUser) => {
  const redirected = requireUser(context, currentUser);
  if (redirected) return redirected;

  try {
    const { data } = await client.get('/api/orders');
    return { orders: data, renderedAt: Date.now() };
  } catch (err) {
    return { orders: [], renderedAt: Date.now() };
  }
};

export default OrderIndex;
