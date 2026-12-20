import { artClass } from '../lib/format';

export const Errors = ({ errors }) => {
  if (!errors || !errors.length) return null;
  return (
    <div className="alert" role="alert">
      <ul>
        {errors.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </div>
  );
};

export const Art = ({ ticket, className = '', style, showTag = true }) => (
  <div className={`art ${artClass(ticket)} ${className}`} style={style}>
    {showTag && ticket?.category ? <span className="art-tag">{ticket.category}</span> : null}
  </div>
);

export const Logo = ({ light = false }) => (
  <span className="logo" style={light ? { color: '#fff' } : undefined}>
    <i className={`logo-mark${light ? ' light' : ''}`} />
    Ticketing
  </span>
);
