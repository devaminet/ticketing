import Link from 'next/link';
import { useRouter } from 'next/router';
import { Logo } from './ui';
import { initials } from '../lib/format';

const NAV = [
  { label: 'Browse', href: '/', match: (p) => p === '/' || p.startsWith('/tickets/[') },
  { label: 'Sell tickets', href: '/tickets/new', match: (p) => p === '/tickets/new' },
  { label: 'My orders', href: '/orders', match: (p) => p.startsWith('/orders') },
];

const Header = ({ currentUser }) => {
  const { pathname } = useRouter();

  return (
    <nav className="nav">
      <Link href="/">
        <Logo />
      </Link>

      <div className="nav-links">
        {NAV.map(({ label, href, match }) => (
          <Link key={href} href={href} className={match(pathname) ? 'on' : ''}>
            {label}
          </Link>
        ))}
      </div>

      <div className="nav-right">
        {currentUser ? (
          <>
            <Link href="/auth/signout" className="muted">
              Sign out
            </Link>
            <div className="avatar" title={currentUser.email}>
              {initials(currentUser.email)}
            </div>
          </>
        ) : (
          <>
            <Link href="/auth/signin" className="muted">
              Sign in
            </Link>
            <Link href="/auth/signup" className="btn btn-primary btn-sm">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Header;
