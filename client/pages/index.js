import { useMemo, useState } from 'react';
import Link from 'next/link';
import TicketCard from '../components/ticket-card';

const FILTERS = [
  { label: 'All', value: null },
  { label: 'Concerts', value: 'Concert' },
  { label: 'Sports', value: 'Sports' },
  { label: 'Theatre', value: 'Theatre' },
  { label: 'Festivals', value: 'Festival' },
];

const LandingPage = ({ currentUser, tickets = [], loadError }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((t) => {
      if (category && t.category !== category) return false;
      if (!q) return true;
      return [t.title, t.venue, t.category]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [tickets, query, category]);

  const sellHref = currentUser ? '/tickets/new' : '/auth/signin?next=%2Ftickets%2Fnew';

  return (
    <main className="page">
      <div className="row-between">
        <div>
          <h1>Find tickets for your next event</h1>
          <p className="lead">Verified resale tickets from real fans, at fair prices.</p>
        </div>
        <Link href={sellHref} className="btn btn-primary">
          + Sell a ticket
        </Link>
      </div>

      <div className="search">
        <div className="input-wrap">
          <span className="prefix">🔍</span>
          <input
            className="input"
            placeholder="Search events, artists or venues"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="chips">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={`chip${category === f.value ? ' on' : ''}`}
              onClick={() => setCategory(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loadError ? (
        <div className="card empty">
          <h2>Tickets are unavailable right now</h2>
          <p className="muted">The tickets service didn't respond. Try again in a moment.</p>
        </div>
      ) : visible.length ? (
        <div className="ticket-grid">
          {visible.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} href={`/tickets/${ticket.id}`} />
          ))}
        </div>
      ) : (
        <div className="card empty">
          <h2>{tickets.length ? 'No tickets match your search' : 'No tickets listed yet'}</h2>
          <p className="muted">
            {tickets.length
              ? 'Try a different search or category.'
              : 'Be the first to list a ticket you can no longer use.'}
          </p>
          {!tickets.length && (
            <Link href={sellHref} className="btn btn-primary">
              Sell a ticket
            </Link>
          )}
        </div>
      )}
    </main>
  );
};

LandingPage.getInitialProps = async (context, client) => {
  try {
    const { data } = await client.get('/api/tickets');
    return { tickets: data };
  } catch (err) {
    return { tickets: [], loadError: true };
  }
};

export default LandingPage;
