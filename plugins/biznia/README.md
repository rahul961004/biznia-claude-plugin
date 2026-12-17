# Biznia for Claude

Book real local businesses in Sarnia, Ontario without leaving Claude. Biznia lists local service providers with their real prices and live availability.

**Free pilot:** Biznia is currently in a free pilot in Sarnia with a limited catalog — home cleaning services today. The platform is built for much more (snow removal, lawn care, handyman, salon appointments, classes, ordering from local shops, renting rooms by the night), and those open up as more businesses join. Right now, Claude can complete cleaning bookings.

## What you can ask

- "Find me a house cleaner in Sarnia this week and book the cheapest one on Friday morning."
- "What does a deep clean cost, and what's included?"
- "Show my upcoming bookings and cancel the one on Monday."
- "I've had my cleaning done — help me leave a review."
- "I run a cleaning company — how do I list my business on Biznia?"
- "What's happening in Sarnia this weekend? Any food specials tonight?"
- "Does SAVE20 work for the deep clean at Sparkle Cleaning?"
- "My Biznia booking link code is ab3cd4ef5g."

## What's included

| Component | What it does |
|---|---|
| **Biznia connector** (`.mcp.json`) | Connects Claude to Biznia's remote MCP server at `https://biznia-mcp.vercel.app/api/mcp`. It has 55 customer tools for search, availability, booking, orders, quotes, rentals, reviews (including your own reviews), refund requests, payment-link recovery, paying a balance, moving a booking, Biznia support, business onboarding, your own account (view, update, export, request deletion), and claiming a business you own. New in this version: `whats_happening` (current specials, events, new products and open slots posted by Biznia businesses), `check_coupon` (check a coupon code and the price with it, without using it up) and `open_booking_link` (open a business's own booking link or QR code). |
| **`sarnia-local-booking` skill** | Teaches Claude the booking flow: which tool to use, what to ask the customer, and the safety rules — plus the review flow (leaving, editing and listing your own reviews). Claude always confirms the price and time before booking, never invents prices or availability, and takes payment only through Stripe. |

## What the server's tools can do

The Biznia server's tools act for you, not only read. In plain words, they can:

- **Pay:** `book_service`, `book_recurring_service`, `book_seats`, `book_series`, `book_stay` and `place_order` create real bookings, stays and orders and can charge you (in full or a deposit) through a Stripe payment link. `get_payment_link` gets the payment link again, `pay_balance` gives a Stripe link to pay the rest after a deposit, and `accept_quote` accepts a business's price and books the job. A coupon code given to `book_service` or `place_order` takes the business's discount off what you pay.
- **Cancel:** `cancel_booking`, `cancel_order`, `cancel_stay` and `cancel_recurring_series` cancel your own bookings, orders, stays and repeating services. Cancelling a booking emails the business and you; cancelling a paid booking also sends a refund request to the business (you can skip that). `reschedule_booking` moves a booking to another time and emails you and the business. `skip_series_dates` cancels the bookings of a repeating service between two dates and emails you and the business. `decline_quote` turns down a quote.
- **Send:** `request_quote`, `request_callback` and `request_refund` send your request and contact details to the business. Booking tools send your name, phone and address to the business, and Biznia emails you a confirmation. `submit_onboarding` sends a business application to Biznia. `delete_my_account` sends an account-deletion request to Biznia. `contact_biznia_support` sends your message and account email to Biznia support. `request_review_removal` asks Biznia to take down one of your reviews. `update_onboarding_application` changes a pending business application. `request_business_claim` emails a one-time 6-digit code to the business email on file for a business you say you own.
- **Publish:** `write_review` and `edit_review` publish or change your review, and `review_photo_decision` publishes or withdraws its photo, on the business's public page.
- **Fetch:** `prefill_business_from_url` fetches a web page you give it.
- **Change your account:** `update_my_profile` changes the name and phone on your Biznia account, and `update_booking_details` changes the phone, address or note on an upcoming booking (the business sees it). `verify_business_claim` checks that code and links your signed-in account as the owner of that business, so the Biznia Business tools work with your login.
- **Delete:** `delete_my_account` asks Biznia to delete your account and personal data. Nothing is deleted at once: Biznia deletes it within 30 days, and you can withdraw the request before then. No other tool deletes anything. The only tool that changes access is `verify_business_claim`, which adds owner access to the one business whose emailed code you entered.
- **Record a visit:** `open_booking_link` tells you which business a booking link belongs to and records that the link was opened, so the business can see bookings that came through its own link. It books nothing.

Every other tool only reads: search, availability, business details, staff lists, onboarding terms and status, your own bookings, orders, stays, quotes, reviews and refund requests, your profile (`get_my_profile`), a copy of all your data (`export_my_data`) your payments with Stripe receipts (`my_payments`), what's happening in Sarnia (`whats_happening`) and coupon checks (`check_coupon`, which does not use up the code). Claude confirms the item, time and total price with you before any tool that books, pays, cancels, sends or publishes, and gets your clear yes before requesting account deletion.

## Setup

1. Install the plugin from this repository in Claude Code — first add the marketplace, then install: `/plugin marketplace add rahul961004/biznia-claude-plugin`, then `/plugin install biznia --marketplace rahul961004/biznia-claude-plugin`.
2. Open the plugin's **Connectors** tab and connect **Biznia**.
3. Sign in on the Biznia page that opens, or create a free account there. You can search without signing in. Booking, ordering and viewing your own records need an account.


## Claiming a business you own

If you own a business already listed on Biznia but sign in with a different email from the business email on file, `request_business_claim` emails a one-time code to that business address. You read it from that inbox and give it back, and `verify_business_claim` links your account as the owner. The code is never shown in chat, expires in 15 minutes, and linking is logged. No business is ever linked by name matching.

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
