import Router from 'next/router';

// Redirect from getInitialProps on either the server or the client.
export const redirect = (ctx, location) => {
  if (ctx.res) {
    ctx.res.writeHead(302, { Location: location });
    ctx.res.end();
  } else {
    Router.replace(location);
  }
  return {};
};

export const requireUser = (ctx, currentUser) => {
  if (currentUser) return null;
  const next = encodeURIComponent(ctx.asPath || '/');
  return redirect(ctx, `/auth/signin?next=${next}`);
};

// Only follow same-site relative paths after sign-in.
export const safeNext = (next) =>
  typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/';
