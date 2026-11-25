# Biznia for Business

Run your Biznia business from Claude. This plugin is for owners of Sarnia businesses that are approved on Biznia. Talk to Claude to update your services and prices, open or block time slots, manage staff and rental units, and handle bookings and product orders. You can also reply to quote requests, read your reviews, check your Stripe balance, and handle refund requests. You don't need a dashboard or a laptop.

Not on Biznia yet? Install the customer **Biznia** plugin and ask Claude: "I want to list my business on Biznia." Once your business is approved, the Biznia team sends you your personal business connector link.

## What you can ask

- `/biznia-business:today`: a morning briefing of new bookings, orders, quote and callback requests, and refund requests.
- "Raise my deep-clean price to $180 and add a 'move-out clean' service for $240, 4 hours."
- "I'm closed on Dec 24–26. Block those days."
- "Add Priya as staff, Tuesdays to Saturdays 9 to 5, and let her take haircuts."
- "Reply to the quote request for the bathroom repair: $350, two days' work."
- "Is Biznia working for me? Show my proof report for this month."
- "What's my Stripe balance? Open my payout dashboard."

## What's included

| Component | What it does |
|---|---|
| **Biznia Business connector** (`.mcp.json`) | Connects Claude to the owner side of Biznia's remote MCP server, using your personal business link. It has 45 owner tools for your listing, services, products, schedules and slots, staff, classes, rental units and rates, bookings, orders, quotes, reviews, deposits, Stripe status, balance and payouts, refunds, and proof-of-results stats. |
| **`biznia-owner-desk` skill** | Teaches Claude to confirm every change before making it, to run `generate_slots` after a schedule change, and to handle refunds safely. |
| **`/biznia-business:today` command** | A read-only daily briefing. It changes nothing until you say so. |

## Setup

1. Install the plugin: search for it in the Claude plugin directory, or in Claude Code run `/plugin install biznia-business --marketplace rahul961004/biznia-claude-plugin`.
2. When asked for **Your Biznia business connector link**, paste the personal link Biznia sent you (`https://biznia-mcp.vercel.app/api/mcp/business?key=…`). It is stored masked, in your system's secure credential storage.
3. Ask Claude: "Show my business on Biznia."

Treat that link like a password: anyone who has it can manage your business. If it leaks, contact Biznia support to revoke it and get a new one.

## How it handles money

- Customer payments run through **Stripe**. The plugin never handles card details.
- `refund_payment` and `approve_refund` send real refunds through Stripe. Claude must show you the customer, the booking or order, the amount and the reason, and get your explicit yes for each refund. A refund can never exceed what was paid, and every refund is recorded in Biznia's refund audit log (who, how much and why).
- `get_stripe_balance` and `get_stripe_payout_link` only show your balance and open Stripe's own payout dashboard. Payouts themselves happen on Stripe.

## What this plugin runs, sends and fetches

- **Runs:** nothing on your computer. It contains no scripts, hooks or local servers.
- **Sends:** your requests and the changes you approve go to the Biznia server (`biznia-mcp.vercel.app`, operated by Biznia), authenticated with your personal link. Biznia uses Supabase to store data, Stripe for payments and refunds, and Resend for notification emails.
- **Fetches:** your business's listings, bookings, orders, requests, reviews and stats from Biznia, and your Stripe status and balance through Biznia.
- Biznia does not read your Claude chat history, memory or files.

## Privacy, terms and support

- Privacy policy: https://biznia.ca/privacy
- Terms: https://biznia.ca/terms
- Help and contact: https://biznia.ca/support

## License

MIT. See [LICENSE](LICENSE).
