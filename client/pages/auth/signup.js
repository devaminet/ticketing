import { useState } from 'react';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import useRequest from '../../hooks/use-request';
import AuthLayout from '../../components/auth-layout';
import { Errors } from '../../components/ui';
import { safeNext } from '../../lib/redirect';

const SignUp = () => {
  const { query } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { doRequest, errors, loading } = useRequest({
    url: '/api/users/signup',
    method: 'post',
    body: { email, password },
    onSuccess: () => Router.push(safeNext(query.next)),
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    await doRequest();
  };

  const signinHref = query.next ? `/auth/signin?next=${encodeURIComponent(query.next)}` : '/auth/signin';

  return (
    <AuthLayout>
      <h1>Create your account</h1>
      <p className="lead">Start buying and reselling tickets in minutes.</p>

      <form onSubmit={onSubmit}>
        <div className="field">
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>Between 4 and 20 characters.</p>
        </div>

        <Errors errors={errors} />

        <button className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
        <p className="auth-alt">
          Already have an account? <Link href={signinHref} className="link">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default SignUp;
