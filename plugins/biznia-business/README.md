# Biznia for Business

Join Biznia and run your business from Claude. This plugin is for owners of Sarnia businesses, whether you are new to Biznia or already listed. Talk to Claude to update your services and prices, open or block time slots, manage staff and rental units, and handle bookings and product orders. You can also reply to quote requests, read your reviews, check your Stripe balance, and handle refund requests. You don't need a dashboard or a laptop.

Biznia is currently in a free pilot in Sarnia — the catalog is home cleaning today and grows as more businesses join.

You only ever sign in with your Biznia account; there is no personal link to paste. If your business is new, Claude helps you apply right here. If it is already listed under a different email, Claude sends a one-time code to that business email to link it to your account. Either way, the owner tools switch on in the same chat once you are approved or linked.

## What you can ask

- "I run a cleaning company in Sarnia. Get me on Biznia."
- "My business is already on Biznia under my work email. Link it to this account."
- `/biznia-business:today`: a morning briefing of new bookings, orders, quote and callback requests, and refund requests.
- "Raise my deep-clean price to $180 and add a 'move-out clean' service for $240, 4 hours."
- "I'm closed on Dec 24–26. Block those days."
- "Add Priya as staff, Tuesdays to Saturdays 9 to 5, and let her take deep cleans."
- "Reply to the quote request for the move-out clean: $240, 4 hours."
- "Unblock next Tuesday morning — I can take bookings again."
- "Is Biznia working for me? Show my proof report for this month."
- "What's my Stripe balance? Open my payout dashboard."
- "Post today's lunch special: two tacos for $10 until 8pm."
- "Make SAVE20 for 20% off until Sunday, first 30 customers."
- "Give me my booking link and QR code for the counter."
- "What does Biznia cost me? Am I being charged?"

## What's included

| Component | What it does |
|---|---|
| **Biznia Business connector** | Connects Claude to the owner side of Biznia's remote MCP server, at one fixed address, `https://biznia-mcp.vercel.app/api/mcp/business`, with Biznia sign-in. It has 88 tools: 8 to join Biznia or link your account to a listed business (search, onboarding terms, apply, check or edit your application, draft a listing from your website, claim with an emailed code), and 80 owner tools for your listing, services, products, schedules and slots, staff, classes, rental units and rates, bookings (with date, status and payment filters), your customer directory, orders, quotes, reviews, deposits, Stripe status, balance, payouts and transactions, refunds, proof-of-results stats, switching between your businesses, and Biznia support, alert-email settings, order tracking, a full data export, time-limited updates (specials, events, new products, open slots), coupon codes, your own booking link and QR code, and your Biznia plan. New in this version: `create_business_update`, `list_my_updates`, `update_business_update`, `cancel_business_update`, `create_coupon`, `list_my_coupons`, `update_coupon`, `deactivate_coupon`, `get_my_booking_link`, `rotate_booking_link`, `set_booking_link_active`, `get_my_plan`, `accept_new_terms`, `start_monthly_plan` and `manage_monthly_plan`. |
| **`biznia-owner-desk` skill** | Teaches Claude to confirm every change before making it, to run `generate_slots` after a schedule change, and to handle refunds safely. |
| **`/biznia-business:today` command** | A read-only daily briefing. It changes nothing until you say so. |

## What the server's tools can do

The Biznia Business server's tools change your live business, and customers see the changes right away. In plain words, they can:

- **Refund (you confirm on Biznia):** `refund_payment` and `approve_refund` check a refund, in full or in part, and give you a single-use Biznia link. The refund is sent through Stripe only when you open that link and press Refund; the tools themselves never move money. `decline_refund` refuses a refund request. `connect_stripe` starts Stripe onboarding, and `set_deposit_policy` sets what customers are charged at booking.
- **Biznia plan (switched off until launch):** `start_monthly_plan` returns a secure Stripe page where you add a card for the $19/month Biznia plan; the first charge is never before Biznia's launch on April 10, 2027, and never before your notice period ends, and the tool works only after you accept the new terms and Biznia opens the plan. `manage_monthly_plan` opens Stripe's billing page, where you can change the card, see invoices or cancel the plan. Neither tool charges anything by itself; today both are switched off on the server and return "not open yet".
- **Cancel:** `cancel_stay` cancels a customer's stay at your property. `set_booking_status` and `set_order_status` change customer bookings and orders, including cancelling them. `set_quote_request_status` marks quote and callback requests handled. `cancel_business_update` takes down one of your posted updates (bookings already made are not cancelled).
- **Send:** `submit_onboarding` sends your business application and terms acceptance to Biznia, and `update_onboarding_application` changes a pending application. `request_business_claim` emails a one-time 6-digit code to the business email on file for a business you say you own. `send_quote` sends a price to a customer, `request_review` emails a customer asking for a review, `set_booking_status` emails the customer when you mark a booking completed, cancelled or no-show, `contact_biznia_support` sends your message to Biznia support, `flag_review` reports a review to Biznia for moderation, and `request_business_change` sends Biznia a request to close your business or transfer it to a new owner (nothing changes until Biznia acts on it).
- **Publish:** `update_business_profile`, `add_service`, `update_service`, `add_product`, `update_product`, `add_unit`, `update_unit`, `set_rate_calendar`, `set_schedule`, `generate_slots`, `block_slot`, `unblock_slot`, `set_slot_capacity`, `define_intake_questions` and `assign_service_staff` change what customers see and can book. `reply_to_review` publishes your public reply to a review. `set_order_tracking` shows customers where their order is. `create_business_update` and `update_business_update` publish or change a time-limited special, event, new product or open-slot notice that customers see when they ask "what's happening in Sarnia?" (every update expires, at most 30 days). `create_coupon` and `update_coupon` publish or change a coupon code customers can use when booking or ordering (you fund the discount).
- **Delete (by deactivating):** `set_service_active`, `set_product_active`, `set_unit_active` and `set_staff_active` take items and staff off your listing. `deactivate_coupon` turns off a coupon code. Nothing is permanently deleted.
- **Change access:** `verify_business_claim` links your Biznia account as the owner of a business once you give the code from its business email (no business is ever linked by name matching). `add_staff`, `update_staff`, `set_staff_active` and `set_staff_schedule` add, rename, remove or reschedule bookable staff. `switch_business` changes which of your businesses the tools act on. `notification_preferences` turns your Biznia alert emails on or off. `rotate_upload_link` replaces your photo upload link, and the old link stops working. `get_my_booking_link` creates your business's public booking link and QR code the first time it is called. `rotate_booking_link` replaces that link and QR code, and the old link and every printed QR code stop working at once. `set_booking_link_active` switches the link off or back on.
- **Record terms acceptance:** `accept_new_terms` records, in your business's name, that you accept Biznia's new terms and pricing. It only runs after Claude has shown you the terms in full and you typed your name and "I accept the Biznia Onboarding Terms". Accepting charges nothing.

- **Fetch:** `prefill_business_from_url` fetches a web page you give it, to draft your listing.

Every other tool only reads: Biznia business search, the onboarding terms, your application status, your business, your businesses list, your customers, services, products, units, schedules, slots, staff, bookings, orders, quote and refund requests, reviews, attendees, uploads, upload link, Stripe status and balance, payouts and transactions, payout link, proof report, data export (`export_business_data`), your updates (`list_my_updates`), coupon codes and their use (`list_my_coupons`) and your plan and what you pay (`get_my_plan`). Claude must show you the change and get your yes before any tool that prepares a refund, cancels, sends, publishes, changes access, records terms acceptance or opens a plan billing page.

## Getting started

1. Add Biznia for Business from the Claude directory.
2. When Claude asks, sign in with your Biznia account (the same email and password as the Biznia website, or Google). New to Biznia? Choose "Create your account" on the sign-in page.
3. Ask Claude: "Show my business on Biznia." New to Biznia? Ask: "Get my business on Biznia."

Your sign-in reaches only the business your account owns. If your account is not linked to a business yet, only the join and claim tools work until Biznia approves your application or you verify the claim code. To switch businesses, sign in again and choose the other one.

## How it handles money

- Customer payments run through **Stripe**. The plugin never handles card details.
- `refund_payment` and `approve_refund` never move money themselves. They check the refund and give you a single-use Biznia link that expires in 30 minutes; the refund goes back to the customer through Stripe only when you press Refund on that page. Claude shows you the customer, the booking or order, the amount and the reason first. A refund can never exceed what was paid, and every refund is recorded in Biznia's refund audit log (who, how much and why).
- Biznia is a free pilot. Nothing is charged to your business before Biznia's launch on April 10, 2027. The $19/month plan tools (`start_monthly_plan`, `manage_monthly_plan`) are switched off until then; when they open, card details go only to Stripe's own page.
- Coupon discounts come out of your price; Biznia never charges you for a coupon.
- `get_stripe_balance` and `get_stripe_payout_link` only show your balance and open Stripe's own payout dashboard. Payouts themselves happen on Stripe.

## What this plugin runs, sends and fetches

- **Runs:** nothing on your computer.
- **Sends:** your requests and the changes you approve go to the Biznia server (`biznia-mcp.vercel.app`, operated by Biznia), authenticated with your Biznia sign-in. Biznia uses Supabase to store data, Stripe for payments and refunds, and Resend for notification emails.
- **Fetches:** a web page you share during onboarding (to draft your listing), your business's listings, bookings, orders, requests, reviews and stats from Biznia, and your Stripe status and balance through Biznia.
- Biznia does not read your Claude chat history, memory or files.

## Privacy, terms and support

- Privacy policy: https://biznia.ca/privacy
- Terms: https://biznia.ca/terms
- Help and contact: https://biznia.ca/support

## License

MIT. See [LICENSE](LICENSE).
