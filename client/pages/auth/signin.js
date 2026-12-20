import { useState } from 'react';
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import useRequest from '../../hooks/use-request';
import AuthLayout from '../../components/auth-layout';
import { Errors } from '../../components/ui';
import { safeNext } from '../../lib/redirect';

const SignIn = () => {
  const { query } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { doRequest, errors, loading } = useRequest({
    url: '/api/users/signin',
    method: 'post',
    body: { email, password },
    onSuccess: () => Router.push(safeNext(query.next)),
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    await doRequest();
  };

  const signupHref = query.next ? `/auth/signup?next=${encodeURIComponent(query.next)}` : '/auth/signup';

  return (
    <AuthLayout>
      <h1>Welcome back</h1>
      <p className="lead">Sign in to buy or sell tickets.</p>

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
            autoComplete="current-password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Errors errors={errors} />

        <button className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="auth-alt">
          New here? <Link href={signupHref} className="link">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default SignIn;
