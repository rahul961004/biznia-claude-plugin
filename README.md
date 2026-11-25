# Biznia plugins for Claude

These are the official [Biznia](https://biznia.ca) plugins for Claude. Biznia is a booking platform for real local businesses in Sarnia, Ontario. It covers home and personal services, local shops, classes, and rooms rented by the night, all with real prices and live availability.

| Plugin | For | What it does |
|---|---|---|
| [`biznia`](plugins/biznia) | Customers | Find, price and book local services, order from local shops, rent rooms by the night, and track your bookings, orders, quotes and refund requests. |
| [`biznia-business`](plugins/biznia-business) | Business owners on Biznia | Manage your listing, prices, schedule, staff, rentals, bookings, orders, quotes, reviews, refunds and Stripe payouts. |

Both plugins connect Claude to Biznia's remote MCP server at `https://biznia-mcp.vercel.app`. They run nothing on your computer: no scripts, hooks or local servers.

## Install

**From the Claude plugin directory:** search for **Biznia**.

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
