# Biznia plugins for Claude

These are the official [Biznia](https://biznia.ca) plugins for Claude. Biznia is a booking platform for real local businesses in Sarnia, Ontario, with real prices and live availability.

**Free pilot:** Biznia is currently in a free pilot in Sarnia with a limited catalog — home cleaning services today, expanding to more trades and shops as businesses join.

| Plugin | For | What it does |
|---|---|---|
| [`biznia`](plugins/biznia) | Customers | Find, price and book local services (home cleaning in the pilot today); its tools can send quote, callback, refund, support and account-deletion requests, publish reviews, pay through Stripe Checkout links, apply business coupon codes, cancel or reschedule bookings, update your profile and booking details, and link your account to a business you own by an emailed code. It also shows what's happening in Sarnia, checks coupon codes and opens a business's own booking link. |
| [`biznia-business`](plugins/biznia-business) | Business owners on Biznia | Manage your listing, prices, schedule, staff, rentals, bookings, orders, quotes, reviews, refunds and Stripe payouts; its tools can send quotes and customer emails, publish listing changes and review replies, delete by deactivating services, products, units and staff, prepare refunds you confirm on a Biznia page, post specials and events, manage coupon codes and your booking link and QR code, record acceptance of new terms, and open Stripe pages for the $19/month Biznia plan (no charge before April 10, 2027). |

Both plugins connect Claude to Biznia's remote MCP server at `https://biznia-mcp.vercel.app`. They run nothing on your computer: no scripts, hooks or local servers.

## What the tools can do

These servers' tools take real actions, not only reads. The customer `biznia` tools can book, place orders, pay through Stripe Checkout links, pay a balance after a deposit, apply business coupon codes, cancel or reschedule bookings, orders and stays, send quote, callback, refund, support and account-deletion requests, publish and edit reviews, request review removal, update the signed-in customer's profile and booking details, export the customer's own data, and link the signed-in account as owner of an existing business after a one-time code emailed to the business address on file is entered. Account deletion is request-only; the tool does not delete the account itself. The owner `biznia-business` tools can change and publish the live listing and prices, publish review replies, send quotes, customer emails and Biznia requests, cancel stays and bookings, prepare customer refunds that the owner confirms on a Biznia page (the tools never move money), publish and take down specials and events, create, change and turn off coupon codes, delete by deactivating services, products, units and staff, change staff, upload-link and booking-link access, record acceptance of Biznia's new terms, and open Stripe pages to start or manage the $19/month Biznia plan (switched off; no charge before April 10, 2027). Each plugin's README lists every such tool.

## Install

**In Claude Code, from this repository:**

```
/plugin marketplace add rahul961004/biznia-claude-plugin
/plugin install biznia@biznia
/plugin install biznia-business@biznia
```

Then connect Biznia from the plugin's Connectors tab, or run `/mcp`, and sign in with your Biznia account.

## Other assistants

The [`muse`](muse) folder holds the documents and form answers for the Muse connectors. [Tool documentation](muse/customer/TOOLS.md) covers every customer tool; [business tools](muse/business/TOOLS.md) are listed separately.

## Privacy, terms and support

- Privacy policy: https://biznia.ca/privacy
- Terms: https://biznia.ca/terms
- Help and contact: https://biznia.ca/support

## License

MIT. See [LICENSE](LICENSE).
