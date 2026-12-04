# Biznia plugins for Claude

These are the official [Biznia](https://biznia.ca) plugins for Claude. Biznia is a booking platform for real local businesses in Sarnia, Ontario, with real prices and live availability.

**Free pilot:** Biznia is currently in a free pilot in Sarnia with a limited catalog — home cleaning services today, expanding to more trades and shops as businesses join.

| Plugin | For | What it does |
|---|---|---|
| [`biznia`](plugins/biznia) | Customers | Find, price and book local services (home cleaning in the pilot today), and track your bookings, orders, quotes and refund requests. |
| [`biznia-business`](plugins/biznia-business) | Business owners on Biznia | Manage your listing, prices, schedule, staff, rentals, bookings, orders, quotes, reviews, refunds and Stripe payouts. |

Both plugins connect Claude to Biznia's remote MCP server at `https://biznia-mcp.vercel.app`. They run nothing on your computer: no scripts, hooks or local servers.

## What the tools can do

These servers' tools take real actions, not only reads. The customer `biznia` tools can book, place orders, take payment through Stripe links, cancel bookings and orders, send quote, callback and refund requests, and publish reviews. The owner `biznia-business` tools can change the live listing and prices, send quotes and customer emails, cancel stays and bookings, issue Stripe refunds, deactivate services and staff, and change staff and upload-link access. Each plugin's README lists every such tool.

## Install

**In Claude Code, from this repository:**

```
/plugin marketplace add rahul961004/biznia-claude-plugin
/plugin install biznia@biznia
/plugin install biznia-business@biznia
```

Then connect Biznia from the plugin's Connectors tab, or run `/mcp`, and sign in with your Biznia account.

## Privacy, terms and support

- Privacy policy: https://biznia.ca/privacy
- Terms: https://biznia.ca/terms
- Help and contact: https://biznia.ca/support

## License

MIT. See [LICENSE](LICENSE).
