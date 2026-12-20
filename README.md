# Ticketing

A ticket resale marketplace built as event-driven microservices.

| Service      | Responsibility                                               |
| ------------ | ------------------------------------------------------------ |
| `auth`       | Sign up / sign in / sign out, JWT stored in a cookie session |
| `tickets`    | Create, list, show and update ticket listings                |
| `orders`     | Reserve a ticket for 15 minutes, list a user's orders        |
| `payments`   | Charge an order through Stripe                               |
| `expiration` | Bull + Redis job that cancels unpaid orders when they expire |
| `client`     | Next.js front end                                            |

Services communicate through NATS Streaming events and share code through the
[`@tkhtickets/common`](https://www.npmjs.com/package/@tkhtickets/common) package.

## Prerequisites (Windows)

- **Docker Desktop** with Kubernetes enabled (Settings → Kubernetes → Enable Kubernetes)
- **Skaffold**: `winget install Google.ContainerTools.Skaffold`
- A **Stripe test account**: you need its secret key (`sk_test_…`) and publishable key (`pk_test_…`)

## First-time setup

1. **Fill in `.env`** at the project root (copy `.env.example` if it's missing):

   | Variable                 | What to put                                                         |
   | ------------------------ | ------------------------------------------------------------------- |
   | `JWT_KEY`                | Any long random string (already generated for you)                  |
   | `STRIPE_KEY`             | Stripe **secret** test key, `sk_test_…`                             |
   | `NEXT_PUBLIC_STRIPE_KEY` | Stripe **publishable** test key, `pk_test_…`, from the same account |

   Get both Stripe keys at <https://dashboard.stripe.com/test/apikeys>. All other settings
   (Mongo, NATS, Redis URLs) are already in `infra/k8s/*.yml`.

2. From the project root, in PowerShell **run as Administrator**:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\setup.ps1
   ```

   Or just double-click `scripts\setup.cmd`. It asks for Administrator rights and runs the same script.
   (Double-clicking `setup.ps1` itself only opens it in Notepad.)

   The script checks that `docker`, `kubectl` and `skaffold` are installed, installs the
   **ingress-nginx** controller if needed, loads `.env` into the `jwt-secret` and `stripe-secret`
   Kubernetes secrets, and adds `127.0.0.1 ticketing.dev` to your hosts file.

   Changed `.env` later? Run the script again: it updates the secrets and restarts the pods.

## Run it

```powershell
skaffold dev
```

The first build takes a few minutes. When all pods are running, open **https://ticketing.dev**
in **Chrome or Edge**. On the certificate warning, click anywhere on the page and type
`thisisunsafe`. Firefox can't open it: every `.dev` domain is on the browsers' HSTS preload list,
and Firefox has no way to bypass that for a self-signed certificate.

Code changes in any service's `src/` folder and in `client/` are synced into the running
containers automatically.

### Test payments

Use any [Stripe test card](https://docs.stripe.com/testing), for example `4242 4242 4242 4242`
with any future expiry date and any CVC.

## Using the app

1. **Sign up** at `/auth/signup`
2. **Sell a ticket**: title, category, date, venue, price and optional notes
3. Sign in with a **second account** (you can't buy your own listing), open the ticket and
   click **Purchase ticket**. The ticket is reserved for 15 minutes.
4. Pay with a test card. The order becomes **Complete** once the `payment:created` event is
   processed. If you don't pay in time, the expiration service cancels the order and the ticket
   is listed again.

## Running the client outside Kubernetes

Useful for fast UI work against any API on another host:

```powershell
cd client
npm install
$env:API_PROXY = "http://localhost:4000"; npm run dev
```

`API_PROXY` forwards `/api/*` from the dev server (and server-side rendering) to that address.

## Tests

Each backend service has a Jest suite that runs against an in-memory MongoDB:

```powershell
cd tickets
npm install
npm test
```

GitHub Actions runs the auth, tickets, orders and payments suites on pull requests.
