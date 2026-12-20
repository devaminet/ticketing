import { useState } from 'react';
import Link from 'next/link';
import Router from 'next/router';
import useRequest from '../../hooks/use-request';
import TicketCard from '../../components/ticket-card';
import { Errors } from '../../components/ui';
import { CATEGORIES } from '../../lib/format';
import { requireUser } from '../../lib/redirect';

const NewTicket = () => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Concert');
  const [date, setDate] = useState('');
  const [venue, setVenue] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  const { doRequest, errors, loading } = useRequest({
    url: '/api/tickets',
    method: 'post',
    body: {
      title: title.trim(),
      price,
      category,
      venue: venue.trim() || undefined,
      date: date || undefined,
      description: description.trim() || undefined,
    },
    onSuccess: (ticket) => Router.push('/tickets/[ticketId]', `/tickets/${ticket.id}`),
  });

  const onSubmit = (event) => {
    event.preventDefault();
    doRequest();
  };

  const onPriceBlur = () => {
    const value = parseFloat(price);
    if (!isNaN(value)) setPrice(value.toFixed(2));
  };

  const preview = {
    id: 'preview',
    title: title || 'Your event title',
    category,
    venue,
    date: date || undefined,
    price: parseFloat(price) || 0,
  };

  return (
    <main className="page sell">
      <div>
        <h1>Sell a ticket</h1>
        <p className="lead">List your ticket in under a minute. You get paid as soon as it sells.</p>

        <form className="card sell-form" onSubmit={onSubmit}>
          <div className="field">
            <label className="label" htmlFor="title">Event title</label>
            <input
              id="title"
              className="input"
              placeholder="e.g. Winter Lights Festival — Day Pass"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label className="label" htmlFor="category">Category</label>
              <select
                id="category"
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="date">Event date</label>
              <input
                id="date"
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="venue">Venue</label>
            <input
              id="venue"
              className="input"
              placeholder="e.g. Harbour Park"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="price">Price (USD)</label>
            <div className="input-wrap">
              <span className="prefix">$</span>
              <input
                id="price"
                className="input"
                inputMode="decimal"
                placeholder="0.00"
                value={price}
                onBlur={onPriceBlur}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="description">
              Notes for buyers <span className="muted" style={{ fontWeight: 400 }}>(optional)</span>
            </label>
            <textarea
              id="description"
              className="input"
              placeholder="Seat details, why you're selling…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Errors errors={errors} />

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1, height: 50 }} disabled={loading}>
              {loading ? 'Listing…' : 'List ticket'}
            </button>
            <Link href="/" className="btn btn-ghost" style={{ height: 50 }}>
              Cancel
            </Link>
          </div>
        </form>
      </div>

      <div className="preview-col">
        <div className="eyebrow" style={{ marginBottom: 12 }}>Preview</div>
        <TicketCard ticket={preview} />
        <div className="card how">
          <b>How selling works</b>
          ✓ Your listing goes live instantly
          <br />✓ Buyers get a 15-minute hold to pay
          <br />✓ You can edit the price until it's reserved
        </div>
      </div>
    </main>
  );
};

NewTicket.getInitialProps = async (context, client, currentUser) => {
  return requireUser(context, currentUser) || {};
};

export default NewTicket;
