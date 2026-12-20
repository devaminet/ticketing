import Link from 'next/link';
import { Logo } from './ui';

const AuthLayout = ({ children }) => (
  <div className="auth">
    <aside className="art a1 auth-side">
      <Link href="/">
        <Logo light />
      </Link>
      <div>
        <div className="headline">
          Your seat,
          <br />
          someone else&apos;s
          <br />
          lucky night.
        </div>
        <p>Buy and resell event tickets safely, with every ticket held just for you while you pay.</p>
      </div>
      <div className="copy">© {new Date().getFullYear()} Ticketing</div>
    </aside>
    <div className="auth-main">
      <div className="auth-form">{children}</div>
    </div>
  </div>
);

export default AuthLayout;
