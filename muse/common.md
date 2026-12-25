## Connection

| | |
|---|---|
| Endpoint | `{{ENDPOINT}}` |
| Transport | Streamable HTTP, JSON responses, stateless |
| Server version | {{VERSION}} |
| Protected-resource metadata | `https://biznia-mcp.vercel.app/.well-known/oauth-protected-resource` |
| Authorization-server metadata | `https://biznia-mcp.vercel.app/.well-known/oauth-authorization-server` |

The endpoint is on `biznia-mcp.vercel.app`, not on `biznia.ca`. Both are run by BizNia AI Inc.; the server is hosted on Vercel.

## Signing in

- OAuth 2.1 authorization code flow with PKCE (`S256` only).
- Clients register with dynamic client registration at `/api/oauth/register`, or use a client ID metadata document.
- Scopes: `biznia` (use Biznia as the signed-in person) and `offline_access` (refresh tokens).
- Access tokens last 1 hour. Refresh tokens last 30 days and are replaced each time they are used. Authorization codes last 5 minutes. Tokens can be revoked at `/api/oauth/revoke`.
- A token works only on the endpoint it was issued for. A customer token does not open the business endpoint, or the reverse.
- An existing account signs in with an email and password, or with Google. There is no code, magic link or second factor at sign-in. Creating an account sends a 6-digit code to the new email address.
- Listing the tools needs no sign-in. A tool that needs an account answers with HTTP 401 and a `WWW-Authenticate` header until the person signs in.

## Permissions

Each person can reach only their own records. The database checks this on every request, not only the tool. Read tools and write tools share one scope; there is no separate read-only sign-in today.

## Results, statuses and errors

- A result is text content holding JSON. Many results include a `summary` written for the person.
- Bookings are `confirmed`, `completed`, `cancelled` or `no_show`. Orders are `pending`, `processing`, `completed` or `cancelled`. Payments are `pending`, `paid`, `failed`, `partially_refunded` or `refunded`.
- When a tool cannot do what was asked, it returns `isError: true` and one text message beginning `Error:` that says what to do next. Nothing is half-done silently: skipped dates in a series, for example, are listed in the result.
- Protocol errors use JSON-RPC codes: `-32601` unknown method, `-32602` unknown tool, `-32603` server error, and `-32001` with HTTP 401 when sign-in is needed.
- All times are Sarnia, Ontario time (America/Toronto). All prices are Canadian dollars.

## Limits

There is no published request limit. Please keep to normal conversational use. These actions have their own limits:

- Business claim codes: 3 requests an hour, 5 attempts per code, 15 minutes per code.
- Refund confirmation pages: one use, 30 minutes.
- Stripe payment links: 24 hours. `get_payment_link` makes a new one for the same amount.
- One review per completed booking or order, editable for 24 hours.
- Slots can be generated up to 60 days ahead.

## Payments

Payments are taken by Stripe on Stripe's own page. The local business is the seller and merchant of record. Biznia and the assistant never see a card number.

1. The tool result states the item, the seller, the total in Canadian dollars, and any deposit and balance.
2. The booking or order is made in the conversation and gets its own number straight away.
3. The result carries a Stripe link for that exact amount. In Muse, the result also says that Muse can pay that page with the person's Stripe Link wallet once they approve the total. The person can also open the link and enter their card.
4. The payment status is then shown by `my_bookings`, `my_orders` or `my_stays`.

Biznia adds no customer fee. Refunds are decided by the business. See [terms](https://biznia.ca/terms/) and [refunds](https://biznia.ca/refunds/).

## Data

- Collected: name, email, phone number and service address when given for a booking, booking and order details, notes, reviews, and the tool calls made. Conversations are not received or stored; only the tool calls are.
- Shared with the business booked: the details it needs to do the work.
- Service providers: Supabase (database and accounts), Stripe (payments), Resend (email), Vercel (hosting) and Cloudflare (DNS and security).
- Personal information is not sold. It is not used for advertising.
- Full policy: https://biznia.ca/privacy

## Help

- Support: support@biznia.ca or https://biznia.ca/support
- Security reports: support@biznia.ca, with "Security" in the subject
- Maintained by BizNia AI Inc., Sarnia, Ontario, Canada
