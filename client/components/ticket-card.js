import Link from 'next/link';
import { Art } from './ui';
import { money, ticketMeta } from '../lib/format';

const Body = ({ ticket }) => (
  <>
    <Art ticket={ticket} />
    <h3>{ticket.title || 'Untitled event'}</h3>
    <div className="meta">{ticketMeta(ticket)}</div>
    <div className="foot">
      <span className="price">{money(ticket.price)}</span>
      {ticket.orderId ? (
        <span className="pill pill-warn">Reserved</span>
      ) : (
        <span className="pill pill-ok">Available</span>
      )}
    </div>
  </>
);

const TicketCard = ({ ticket, href, style }) =>
  href ? (
    <Link href={href} className="card ticket-card" style={style}>
      <Body ticket={ticket} />
    </Link>
  ) : (
    <div className="card ticket-card" style={style}>
      <Body ticket={ticket} />
    </div>
  );

export default TicketCard;
