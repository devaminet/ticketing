import Head from 'next/head';
import { useRouter } from 'next/router';
import '../styles/globals.css';
import buildClient from '../api/build-client';
import Header from '../components/header';

// Pages that render their own full-screen layout without the top nav.
const BARE = ['/auth/signin', '/auth/signup'];

const AppComponent = ({ Component, pageProps, currentUser }) => {
  // Read the route from the router (not getInitialProps): during client-side
  // navigation getInitialProps still sees the previous page's path.
  const { pathname } = useRouter();
  const bare = BARE.includes(pathname);

  return (
    <>
      <Head>
        <title>Ticketing — resell event tickets safely</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      {!bare && <Header currentUser={currentUser} />}
      <Component currentUser={currentUser} {...pageProps} />
    </>
  );
};

AppComponent.getInitialProps = async (appContext) => {
  const client = buildClient(appContext.ctx);

  let currentUser = null;
  try {
    const { data } = await client.get('/api/users/currentuser');
    currentUser = data.currentUser;
  } catch (err) {
    // Auth service unavailable: render the app signed out rather than crash.
  }

  let pageProps = {};
  if (appContext.Component.getInitialProps) {
    pageProps = await appContext.Component.getInitialProps(
      appContext.ctx,
      client,
      currentUser
    );
  }

  return { pageProps, currentUser };
};

export default AppComponent;
