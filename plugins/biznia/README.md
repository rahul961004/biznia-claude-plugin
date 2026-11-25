# Biznia for Claude

Book real local businesses in Sarnia, Ontario without leaving Claude. Biznia lists local service providers and shops with their real prices and live availability. With this plugin, Claude can find a house cleaner, snow removal, lawn care, a handyman, a salon appointment or a class. It can also order from a local shop or rent a room by the night. Claude books it for you and keeps track of your bookings afterwards.

## What you can ask

- "Find me a house cleaner in Sarnia this week and book the cheapest one on Friday morning."
- "Who can clear my driveway tomorrow before 8am? My address is …"
- "I need a quote to fix a leaking kitchen tap."
- "Order a birthday gift basket from a local shop for pickup on Saturday."
- "Is there a room available near downtown Sarnia from Dec 12 to Dec 14?"
- "Show my upcoming bookings and cancel the one on Monday."
- "I run a cleaning company — how do I list my business on Biznia?"

## What's included

| Component | What it does |
|---|---|
| **Biznia connector** (`.mcp.json`) | Connects Claude to Biznia's remote MCP server at `https://biznia-mcp.vercel.app/api/mcp`. It has 32 customer tools for search, availability, booking, orders, quotes, rentals, reviews, refund requests and business onboarding. |
| **`sarnia-local-booking` skill** | Teaches Claude the booking flow: which tool to use, what to ask the customer, and the safety rules. Claude always confirms the price and time before booking, never invents prices or availability, and takes payment only through Stripe. |

## Setup

1. Install the plugin: search for it in the Claude plugin directory, or in Claude Code run `/plugin install biznia --marketplace rahul961004/biznia-claude-plugin`.
2. Open the plugin's **Connectors** tab and connect **Biznia**.
3. Sign in on the Biznia page that opens, or create a free account there. You can search without signing in. Booking, ordering and viewing your own records need an account.

If you already added Biznia as a custom connector, remove it so Claude doesn't see the same tools twice.

## How it handles money

- Claude confirms the service, the date and time, and the total price (in CAD) with you before any booking, order or stay.
- When payment is needed, Biznia returns a secure **Stripe** payment link and you pay on Stripe's page. Claude never sees or asks for your card details.
- Some businesses take a deposit at booking, and the booking result tells you exactly what was charged.
- Refund requests (`request_refund`) only ask the business. No money moves unless the business approves the refund.

## What this plugin runs, sends and fetches

- **Runs:** nothing on your computer. It contains no scripts, hooks or local servers.
- **Sends:** your requests go to the Biznia server (`biznia-mcp.vercel.app`, operated by Biznia). That includes searches and the booking details you give: name, phone, service address, notes and intake answers. Biznia uses Supabase to store accounts and bookings, Stripe for payments, and Resend for booking confirmation emails.
- **Fetches:** business listings, prices and availability from Biznia. When a business shares its website during onboarding, `prefill_business_from_url` fetches that page to draft the listing.
- Biznia does not read your Claude chat history, memory or files.

## Privacy, terms and support

- Privacy policy: https://biznia.ca/privacy
- Terms: https://biznia.ca/terms
- Help and contact: https://biznia.ca/support

Biznia currently serves Sarnia, Ontario, and the surrounding area. All times are Eastern (America/Toronto), and all prices are in Canadian dollars.

## License

MIT. See [LICENSE](LICENSE).
