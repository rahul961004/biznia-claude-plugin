<!-- Made by muse/build.mjs. Do not edit: change intro.md, effects.json or the server, then run it again. -->
# Biznia for Business connector documentation

Biznia for Business lets the owner of a business listed on Biznia run it from a conversation: listing, prices, schedule, staff, rentals, bookings, orders, quotes, reviews, coupons, refunds and Stripe payouts. This page documents the business connector. Customers use a [separate connector](../customer/TOOLS.md).

A new owner can sign in and apply to join Biznia here. The owner tools work once the business is approved and linked to the account.

**What Biznia charges a business.** Nothing until April 10, 2027. From then: CAD $19 a month per business, plus 10% of a new customer's first booking, order or stay made through Biznia (at most $25), 1% for a repeat customer (at most $5), and 0% for the business's own customers who use its own Biznia link or QR code. See https://biznia.ca/pricing/.

## Connection

| | |
|---|---|
| Endpoint | `https://biznia-mcp.vercel.app/api/mcp/business` |
| Transport | Streamable HTTP, JSON responses, stateless |
| Server version | 0.20.0 |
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

## Tools

88 tools: 28 read, 37 write, 23 sensitive write.

- **Read**: returns data and changes nothing.
- **Write**: changes data the signed-in person controls.
- **Sensitive write**: books or orders, leads to a payment or refund, sends an email or message, publishes, records consent, or cannot be undone. The person should confirm first.

| Tool | What it is | Class |
|---|---|---|
| [`search_businesses`](#search_businesses) | Search businesses | Read |
| [`prefill_business_from_url`](#prefill_business_from_url) | Draft a business listing from its website | Write |
| [`get_onboarding_terms`](#get_onboarding_terms) | Get the Biznia Onboarding Terms | Read |
| [`submit_onboarding`](#submit_onboarding) | Apply to join Biznia | Sensitive write |
| [`check_onboarding_status`](#check_onboarding_status) | Check my Biznia application status | Read |
| [`request_business_claim`](#request_business_claim) | Claim my business on Biznia | Sensitive write |
| [`verify_business_claim`](#verify_business_claim) | Verify my business claim code | Sensitive write |
| [`cancel_stay`](#cancel_stay) | Cancel a stay | Sensitive write |
| [`my_business`](#my_business) | My business profile | Read |
| [`update_business_profile`](#update_business_profile) | Update my business profile | Write |
| [`add_service`](#add_service) | Add a service | Write |
| [`list_my_services`](#list_my_services) | List my services | Read |
| [`set_service_active`](#set_service_active) | Show or hide a service | Write |
| [`update_service`](#update_service) | Edit a service | Write |
| [`set_schedule`](#set_schedule) | Set weekly schedule | Write |
| [`generate_slots`](#generate_slots) | Generate booking slots | Write |
| [`list_my_schedules`](#list_my_schedules) | List my weekly schedules | Read |
| [`list_slots`](#list_slots) | List my booking slots | Read |
| [`my_business_bookings`](#my_business_bookings) | My business bookings | Read |
| [`set_booking_status`](#set_booking_status) | Update booking status | Sensitive write |
| [`block_slot`](#block_slot) | Block a time slot | Write |
| [`unblock_slot`](#unblock_slot) | Unblock a time slot | Write |
| [`define_intake_questions`](#define_intake_questions) | Set intake questions | Write |
| [`set_deposit_policy`](#set_deposit_policy) | Set deposit policy | Write |
| [`my_proof_report`](#my_proof_report) | Show my Biznia results report | Read |
| [`list_my_products`](#list_my_products) | List my products | Read |
| [`get_my_upload_link`](#get_my_upload_link) | Get my photo upload link | Write |
| [`list_my_uploads`](#list_my_uploads) | List my uploaded photos | Read |
| [`rotate_upload_link`](#rotate_upload_link) | Replace and invalidate my photo upload link | Sensitive write |
| [`get_my_booking_link`](#get_my_booking_link) | Get my booking link and QR code | Write |
| [`rotate_booking_link`](#rotate_booking_link) | Replace my booking link | Sensitive write |
| [`set_booking_link_active`](#set_booking_link_active) | Switch my booking link on or off | Write |
| [`get_my_plan`](#get_my_plan) | Show my Biznia plan | Read |
| [`accept_new_terms`](#accept_new_terms) | Record acceptance of published Biznia terms | Sensitive write |
| [`start_monthly_plan`](#start_monthly_plan) | Create a Biznia monthly plan checkout link | Sensitive write |
| [`manage_monthly_plan`](#manage_monthly_plan) | Manage my Biznia plan billing | Sensitive write |
| [`add_product`](#add_product) | Add a product | Write |
| [`set_product_active`](#set_product_active) | Show or hide a product | Write |
| [`update_product`](#update_product) | Edit a product | Write |
| [`my_business_orders`](#my_business_orders) | My business orders | Read |
| [`set_order_status`](#set_order_status) | Update order status | Sensitive write |
| [`add_staff`](#add_staff) | Add a staff member | Write |
| [`list_my_staff`](#list_my_staff) | List my staff | Read |
| [`assign_service_staff`](#assign_service_staff) | Assign staff to a service | Write |
| [`set_staff_schedule`](#set_staff_schedule) | Set staff schedule | Write |
| [`set_staff_active`](#set_staff_active) | Activate or deactivate a staff member | Write |
| [`list_slot_attendees`](#list_slot_attendees) | List slot attendees | Read |
| [`set_slot_capacity`](#set_slot_capacity) | Set slot capacity | Write |
| [`list_quote_requests`](#list_quote_requests) | My quote & callback inbox | Read |
| [`send_quote`](#send_quote) | Send a quote | Sensitive write |
| [`set_quote_request_status`](#set_quote_request_status) | Mark a quote request or callback handled | Write |
| [`list_my_reviews`](#list_my_reviews) | My reviews | Read |
| [`request_review`](#request_review) | Ask a customer for a review | Sensitive write |
| [`reply_to_review`](#reply_to_review) | Reply to a review | Sensitive write |
| [`add_unit`](#add_unit) | Add a rental unit | Write |
| [`list_my_units`](#list_my_units) | List my rental units | Read |
| [`set_unit_active`](#set_unit_active) | Show or hide a rental unit | Write |
| [`set_rate_calendar`](#set_rate_calendar) | Set rates or block dates | Write |
| [`list_property_bookings`](#list_property_bookings) | My property bookings | Read |
| [`get_stripe_status`](#get_stripe_status) | My Stripe payment status | Read |
| [`connect_stripe`](#connect_stripe) | Connect Stripe / finish Stripe setup | Sensitive write |
| [`get_stripe_balance`](#get_stripe_balance) | My Stripe balance | Read |
| [`get_stripe_payout_link`](#get_stripe_payout_link) | Open my Stripe dashboard | Write |
| [`refund_payment`](#refund_payment) | Prepare a refund link for the owner to confirm | Sensitive write |
| [`list_refund_requests`](#list_refund_requests) | My refund request inbox | Read |
| [`approve_refund`](#approve_refund) | Approve a refund request (owner confirms on Biznia) | Sensitive write |
| [`decline_refund`](#decline_refund) | Decline a refund request | Sensitive write |
| [`contact_biznia_support`](#contact_biznia_support) | Contact Biznia support | Sensitive write |
| [`update_unit`](#update_unit) | Update a rental unit | Write |
| [`update_staff`](#update_staff) | Update a staff member | Write |
| [`list_my_customers`](#list_my_customers) | My customers | Read |
| [`list_my_businesses`](#list_my_businesses) | My businesses | Read |
| [`switch_business`](#switch_business) | Switch business | Write |
| [`get_stripe_payouts`](#get_stripe_payouts) | My payouts and transactions | Read |
| [`request_business_change`](#request_business_change) | Request or withdraw a business closure or ownership transfer | Sensitive write |
| [`update_onboarding_application`](#update_onboarding_application) | Edit my business application | Write |
| [`flag_review`](#flag_review) | Report a review to Biznia | Sensitive write |
| [`notification_preferences`](#notification_preferences) | My email alert settings | Write |
| [`export_business_data`](#export_business_data) | Export my business data | Read |
| [`set_order_tracking`](#set_order_tracking) | Update order progress | Write |
| [`create_business_update`](#create_business_update) | Post a business update | Sensitive write |
| [`list_my_updates`](#list_my_updates) | My business updates | Read |
| [`update_business_update`](#update_business_update) | Change a business update | Sensitive write |
| [`cancel_business_update`](#cancel_business_update) | Cancel a business update | Write |
| [`create_coupon`](#create_coupon) | Create a coupon code | Write |
| [`list_my_coupons`](#list_my_coupons) | My coupon codes | Read |
| [`update_coupon`](#update_coupon) | Change a coupon code | Write |
| [`deactivate_coupon`](#deactivate_coupon) | Turn off a coupon code | Write |

## Tool reference

### search_businesses

**Search businesses** · Read

Use whenever the user asks about local businesses in Sarnia, Ontario — by name, or which businesses offer a service or category. Searches the live Biznia listings API. Optional: open_now=true for businesses open right now (Toronto time), or latitude+longitude to sort nearest-first with distance_km. Each result carries average_rating and review_count (from verified bookings) when it has reviews; pass sort_by_rating=true when the user asks for the best or top-rated, and min_rating when they name a bar (e.g. at least 4 stars).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `query` | string | no | Business name or category keywords |
| `open_now` | boolean | no | Optional: only businesses open at the current America/Toronto time (businesses with unknown hours are excluded and counted in unknown_hours_dropped) |
| `latitude` | number | no | Optional, with longitude: sort results nearest-first and include distance_km |
| `longitude` | number | no | Optional, with latitude: sort results nearest-first and include distance_km |
| `sort_by_rating` | boolean | no | Optional: sort best-rated first (businesses with no reviews sort last) |
| `min_rating` | number | no | Optional: only businesses averaging at least this rating (1-5) |

### prefill_business_from_url

**Draft a business listing from its website** · Write

Onboarding helper for an ESTABLISHED business that already has a website (or a Google/Facebook page): call this with the link the owner shares and the Biznia onboarding API reads that one public page and drafts their listing — business name, description, phone, email, address, city, hours, and services/products. A service or product is only included WITH a price when the page itself publishes that price next to it; prices and hours are never guessed. The result lists which fields were found and which are still missing. The draft is shown to the owner, who confirms or corrects every field before it is used; then pass the confirmed fields to submit_onboarding together with source_url and prefilled_fields. Use during onboarding AFTER the terms have been accepted (see get_onboarding_terms). Only public http/https pages can be read. Before fetching, confirm permission to copy candidate photos into Biznia storage. This can replace previously staged images from the same URLs. It does not submit the application.

**Side effects:** Reads one public web page and drafts a listing. May copy candidate photos from that page into Biznia storage. Submits nothing.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `url` | string | yes | The business website / Google / Facebook page URL the owner shared, e.g. "https://example-cleaning.ca" |

### get_onboarding_terms

**Get the Biznia Onboarding Terms** · Read

Returns the Biznia Onboarding Terms (current version) for a business or organization that wants to join Biznia. The person is shown the terms in the chat and accepts by replying with their name and the words "I accept the Biznia Onboarding Terms". submit_onboarding requires the terms_version from this result, with terms_accepted=true and accepted_by set to the name they gave.

**Side effects:** None. Reads data only.

**Inputs:** none.

### submit_onboarding

**Apply to join Biznia** · Sensitive write

For a new business that wants to join Biznia: submits an onboarding request with the business details and the services/prices they want to offer. Requires prior acceptance of the Biznia Onboarding Terms (see get_onboarding_terms): this tool refuses to submit without terms_version (current version), terms_accepted=true, and accepted_by — the acceptance is recorded on the request as the consent record. The Biznia team reviews the request, creates the account, and sends the owner a personal connector link. If the business already has a website or a Google/Facebook page, prefill_business_from_url can draft the listing from it for the owner to confirm or correct; pass source_url plus prefilled_fields (the field names confirmed from that draft) with the submission. Collect whatever is still missing manually: business name, category, contact name, email, phone, address, city, and their services with prices.

**Side effects:** Sends an application to join Biznia, with the applicant's recorded acceptance of the onboarding terms.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_name` | string | yes |  |
| `category` | string | no | e.g. Cleaning, Snow Removal, Handyman |
| `contact_name` | string | no |  |
| `email` | string | no |  |
| `phone` | string | no |  |
| `address` | string | no |  |
| `city` | string | no |  |
| `services` | string | no | Free-text list of services and prices they want to offer |
| `source_url` | string | no | Optional: the website/Google/Facebook link the listing was drafted from via prefill_business_from_url (stored on the request for source attribution) |
| `prefilled_fields` | list of string | no | Optional: the field names (e.g. business_name, phone, address, services) that came from the shared website and were confirmed by the owner |
| `prefilled_images` | list of object | no | Optional: the photos from prefill_business_from_url that the owner confirmed in chat (pass the draft images entries, preferring biznia_url when downloaded). Stored on the request so the Biznia team applies them as the logo/cover/product photos when the listing is created. Only include photos the owner actually confirmed. |
| `notes` | string | no |  |
| `terms_version` | string | yes | The terms version returned by get_onboarding_terms; must be the current version |
| `terms_accepted` | boolean | yes | Must be true, and only after the person accepted the terms in this chat |
| `accepted_by` | string | yes | Full name of the person who accepted the terms in this chat |

### check_onboarding_status

**Check my Biznia application status** · Read

Check the status of a business onboarding application to Biznia — pending, approved, or rejected (with the reason when one was given). Use the request_id returned by submit_onboarding, or the email the application was submitted with, or both. No sign-in or personal link is needed: this is for a business that applied and is still waiting to hear back. It reports only that application — never another business, and never a personal connector link.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `request_id` | string | no | The request_id returned by submit_onboarding |
| `email` | string | no | The email the application was submitted with |

### request_business_claim

**Claim my business on Biznia** · Sensitive write

Use when the signed-in user owns a business that is already listed on Biznia but their login is not linked to it — typically because they sign in with a personal email while the business email on file is different, so the business tools say "no business for this account". This emails a 6-digit code to the BUSINESS email on file (never to the user in chat); the user reads it from that inbox and gives it back, then verify_business_claim completes the link. Requires sign-in and the business_id (from search_businesses / get_business_details). The code expires in 15 minutes; max 3 requests per hour. Never guess the code, and never claim a business the user does not own — the code proves control of the business inbox.

**Side effects:** Emails a 6-digit code to the business address on file.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_id` | string | yes | The business_id of the unlinked business being claimed |

### verify_business_claim

**Verify my business claim code** · Sensitive write

Completes a business claim started with request_business_claim: pass the claim_id from that result and the 6-digit code the user read from the business email inbox. On success the signed-in account becomes the linked owner of the business and the business tools work with this login. Wrong codes count toward a 5-attempt limit; expired or replaced codes need a fresh request_business_claim.

**Side effects:** Links the signed-in account to the business as its owner, once the emailed code matches. Five attempts.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `claim_id` | string | yes | The claim_id returned by request_business_claim |
| `code` | string | yes | The 6-digit code from the business email inbox |

### cancel_stay

**Cancel a stay** · Sensitive write

Use whenever the user wants to cancel a stay booking. Cancels by stay_id — customers cancel their OWN stay (from my_stays); business owners cancel a stay on their OWN property (from list_property_bookings). Only a confirmed stay can be cancelled, and cancelling frees the dates for other guests. A customer cannot cancel a stay that is already paid here — ask for a refund with request_refund (stay_id from my_stays) instead; the business approves it and the money is refunded through Stripe.

**Side effects:** Cancels a confirmed stay, frees the dates and emails both sides. It cannot be restored.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `stay_id` | string | yes | Stay id from my_stays (customers) or list_property_bookings (owners) |

### my_business

**My business profile** · Read

Business owner: show my business profile, approval status and service count. Requires the owner's Biznia sign-in (or their personal connector link).

**Side effects:** None. Reads data only.

**Inputs:** none.

### update_business_profile

**Update my business profile** · Write

Business owner: edit my business profile — name, description, phone, email, address, city, state, zip_code, website, hours, logo_url, cover_image_url, and category (give category as a category name, e.g. "Home Services", or category_id). Hours are opening hours as an object keyed by day name, e.g. {"monday": {"open": "09:00", "close": "17:00", "closed": false}, "sunday": {"closed": true}} — display only; bookable times still come from each service's own schedule. Only the fields provided are changed. Approval status, ownership and payment (Stripe) settings can never be changed through this tool.

**Side effects:** Changes the business's live profile. Cannot change approval, ownership or Stripe settings.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | no |  |
| `description` | string | no |  |
| `phone` | string | no |  |
| `email` | string | no |  |
| `address` | string | no |  |
| `city` | string | no |  |
| `state` | string | no |  |
| `zip_code` | string | no |  |
| `website` | string | no |  |
| `hours` | object | no | Opening hours keyed by day name, e.g. {"monday": {"open": "09:00", "close": "17:00", "closed": false}, "sunday": {"closed": true}}. Display only — bookable times come from each service's schedule. |
| `logo_url` | string | no | Logo image URL |
| `cover_image_url` | string | no | Cover image URL |
| `category` | string | no | Category name, e.g. "Home Services" |
| `category_id` | string | no | Or a category id (uuid) instead of a name |

### add_service

**Add a service** · Write

Business owner: add a new service to my business. Provide price_per_hour OR fixed_price, plus duration_minutes. Optionally image_url — a photo already uploaded via your upload link (see get_my_upload_link) or a public photo URL.

**Side effects:** Adds a service to the business's live listing.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes |  |
| `description` | string | no |  |
| `price_per_hour` | number | no |  |
| `fixed_price` | number | no |  |
| `duration_minutes` | integer | no |  |
| `image_url` | string | no | Optional photo URL for this service — use the Biznia URL from list_my_uploads after uploading via your upload link |

### list_my_services

**List my services** · Read

Business owner: list all services on my business (active and inactive).

**Side effects:** None. Reads data only.

**Inputs:** none.

### set_service_active

**Show or hide a service** · Write

Business owner: activate or deactivate (hide) one of my services.

**Side effects:** Shows or hides a service.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | yes |  |
| `active` | boolean | yes |  |

### update_service

**Edit a service** · Write

Business owner: edit one of my existing services (get its id from list_my_services). Change any of: name, description, price_per_hour, fixed_price, duration_minutes, image_url. Only the fields provided are changed — omitted fields keep their current values. For image_url, use the Biznia URL from list_my_uploads after uploading via your upload link.

**Side effects:** Changes a service on the live listing.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | yes |  |
| `name` | string | no |  |
| `description` | string | no |  |
| `price_per_hour` | number | no | New hourly price in CAD dollars |
| `fixed_price` | number | no | New fixed price in CAD dollars |
| `duration_minutes` | integer | no |  |
| `image_url` | string | no | New photo URL for this service — the Biznia URL from list_my_uploads |

### set_schedule

**Set weekly schedule** · Write

Business owner: set the weekly schedule for one of my services. day_of_week: 0=Sunday .. 6=Saturday. Times are 24h HH:MM. Creates or updates the schedule for that weekday.

**Side effects:** Creates or replaces a service's weekly hours for one weekday.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | yes |  |
| `day_of_week` | integer | yes |  |
| `start_time` | string | yes | HH:MM |
| `end_time` | string | yes | HH:MM |
| `slot_duration_minutes` | integer | no | Slot length in minutes, 1-480 |
| `capacity` | integer | no | Bookings per slot, 1 or more |

### generate_slots

**Generate booking slots** · Write

Business owner: generate bookable time slots from my weekly schedules for the next N days (default 30). Run this after setting schedules, and whenever I want to extend availability.

**Side effects:** Opens bookable times from the weekly schedule for the coming days.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `days` | integer | no | How many days ahead (default 30, max 60) |

### list_my_schedules

**List my weekly schedules** · Read

Business owner: list my weekly schedules — which days and hours each of my services is set to take bookings, with slot length and seats per slot. Use whenever the owner asks what hours or schedules they have set.

**Side effects:** None. Reads data only.

**Inputs:** none.

### list_slots

**List my booking slots** · Read

Business owner: list my generated booking slots — the actual bookable times for my services, from today onward by default, with how many seats are taken and whether each slot is bookable or blocked. Filter by service_id or a date range when the owner asks about a specific service or week.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | no | Optional: only slots for this service |
| `from_date` | string | no | Optional: first date to include, YYYY-MM-DD (default today) |
| `to_date` | string | no | Optional: last date to include, YYYY-MM-DD |
| `limit` | integer | no | How many slots to return (default 50, max 200) |

### my_business_bookings

**My business bookings** · Read

Business owner: use whenever the owner asks "show my bookings", "any new bookings?", "check my inbox", "today's bookings", "unpaid bookings", "no-shows this week" — lists my bookings with customer name, phone and email, where each came from (web or an AI agent), payment status and price breakdown. Optional filters: date (today, tomorrow or YYYY-MM-DD) or from_date/to_date, status, payment_status, customer_user_id (from list_my_customers). With a date filter the list is in time order; without one it is newest first.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no | Max bookings (default 20, max 100) |
| `date` | string | no | today, tomorrow, or a date YYYY-MM-DD (Sarnia time) |
| `from_date` | string | no | Start date YYYY-MM-DD (inclusive, Sarnia time) |
| `to_date` | string | no | End date YYYY-MM-DD (inclusive, Sarnia time) |
| `status` | `pending`, `confirmed`, `completed`, `cancelled`, `no_show` | no |  |
| `payment_status` | `pending`, `paid`, `failed`, `refunded`, `partially_refunded` | no | 'pending' = not paid yet |
| `customer_user_id` | string | no | Only this customer (id from list_my_customers) |

### set_booking_status

**Update booking status** · Sensitive write

Business owner: change the status of a booking — confirmed, completed, cancelled, or no_show (the customer did not turn up). SENDS AN EMAIL to the customer when a booking is marked completed, cancelled or no_show. Cancelling a paid booking does not refund it — use refund_payment for that.

**Side effects:** Changes the booking's status. Emails the customer when it is marked completed, cancelled or no-show. Does not refund a paid booking.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | yes |  |
| `status` | `confirmed`, `completed`, `cancelled`, `no_show` | yes |  |

### block_slot

**Block a time slot** · Write

Business owner: block one of my open time slots so customers cannot book it (e.g. I am unavailable then).

**Side effects:** Hides one open time from customers. Reversed with unblock_slot.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `slot_id` | string | yes |  |

### unblock_slot

**Unblock a time slot** · Write

Business owner: unblock one of my blocked time slots so customers can book it again — the exact reverse of block_slot. Only slots I blocked (with no bookings on them) can be unblocked.

**Side effects:** Opens a blocked time to customers again.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `slot_id` | string | yes |  |

### define_intake_questions

**Set intake questions** · Write

Business owner: set the intake questions customers answer when booking one of my services (e.g. "How many bedrooms?", "Gate code?", "Pet on premises?"). Customers see them via check_availability and their answers are stored on each booking. Pass an empty array to clear the questions for that service. Each question is a plain string, or an object {"question": "...", "required": true/false}.

**Side effects:** Replaces the questions customers answer when booking the service.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | yes |  |
| `questions` | list of items | yes | The questions for this service (max 20) |

### set_deposit_policy

**Set deposit policy** · Write

Business owner: require a deposit at booking time instead of the full price. deposit_type "fixed" = a flat CAD amount (deposit_value in dollars, e.g. 25); "percent" = a percentage of the service price (deposit_value 0–100); "none" = clear the policy (full price at booking, as before). With a service_id the policy applies to that service only; without one it applies business-wide (a service-level policy wins over the business-wide one). The balance is due later, arranged directly with the customer.

**Side effects:** Changes how much customers pay at booking: a deposit or the full price.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | no | Optional: apply to this service only. Omit for a business-wide policy. |
| `deposit_type` | `fixed`, `percent`, `none` | yes |  |
| `deposit_value` | number | no | Dollars for "fixed", percent (0–100) for "percent". Not needed for "none". |

### my_proof_report

**Show my Biznia results report** · Read

Business owner: use whenever the owner asks "is Biznia working for me?", "how many people found me through AI?", "show my proof / stats / reach" — returns how often my business appeared in AI searches, how often it was viewed/picked, my bookings by channel (web vs AI agent, and which AI app), estimated revenue from completed bookings, my product orders in the same window (count, by status/source/agent, and real revenue from PAID orders — orders store their totals, so that figure is not an estimate), AND (v3) my stays (count by status/payment/source/agent, real revenue from PAID stays, and booked value of non-cancelled stays), my quote requests and callback requests (counts by kind and status, accepted quotes, quotes converted into bookings, and the conversion rate), plus total_paid_revenue = paid order revenue + paid stay revenue, and (v0.16.0) coupon code use: uses, price before discount, discount given, price after and paid, per code. Also (v0.17.0) where customers came from: through my own booking link or QR code (split into customers I already had on record and new ones) versus through Biznia, and how often my link was opened. Also (v0.18.0) my customers split into first-time, repeat and my own customers who came through my link, and for each paid transaction the amount paid and the Biznia fee taken. Requires the owner's Biznia sign-in (or their personal connector link).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `days` | integer | no | Look-back window in days (default 30, max 365) |

### list_my_products

**List my products** · Read

Business owner: list all products on my business (active and inactive), with prices and stock.

**Side effects:** None. Reads data only.

**Inputs:** none.

### get_my_upload_link

**Get my photo upload link** · Write

Business owner: get my one-tap photo upload link. Use whenever the owner asks how to add photos, a logo, or pictures for products/services — or after creating a product/service they want a photo on. The owner opens the link on their phone (camera roll / take a photo) or laptop (including a whole folder at once); file names are matched to products automatically and anything unmatched gets a dropdown. Then call list_my_uploads to see the Biznia URLs and attach each photo with update_business_profile (logo/cover), update_product or update_service (image_url). A photo the owner drops in THIS chat cannot be uploaded through chat — always send this link instead. Treat the link like a password: show it only to the owner, never post it publicly.

**Side effects:** Creates a private photo-upload link for the owner if there is none, then returns it.

**Inputs:** none.

### list_my_uploads

**List my uploaded photos** · Read

Business owner: list the photos uploaded through my upload link, with their Biznia URLs, the file-name suggestion for each (e.g. blue-vase.jpg suggests "Blue Vase"), which product/service/logo/cover each is mapped to, and whether it is attached yet. Use after the owner uploads photos to attach each one with update_business_profile (logo_url/cover_image_url), update_product or update_service (image_url).

**Side effects:** None. Reads data only.

**Inputs:** none.

### rotate_upload_link

**Replace and invalidate my photo upload link** · Sensitive write

Business owner: replace my photo upload link with a fresh one. Use when the old link may have leaked (it was shared or posted somewhere public). The old link stops working immediately; get the new link from the result and give it to the owner. Photos already uploaded are unaffected.

**Side effects:** Replaces the photo-upload link. The old link stops working at once and cannot be restored.

**Inputs:** none.

### get_my_booking_link

**Get my booking link and QR code** · Write

Business owner: get my business's own Biznia booking link and its QR code, to share on my website, social media, flyers, receipts or the counter. Creates the link the first time. Customers who open it get "Open in Claude" / "Open in ChatGPT" buttons that start a chat already set up to book with me, and anything they book, order or request through it is recorded as coming from my own link (shown in my_proof_report). Returns the link, QR image links (SVG for print, PNG), whether it is on, and how often it was opened. Use rotate_booking_link if the link should be replaced, set_booking_link_active to switch it off or on.

**Side effects:** Creates the business's own booking link and QR code the first time it is called, then returns them.

**Inputs:** none.

### rotate_booking_link

**Replace my booking link** · Sensitive write

Business owner: replace my booking link and QR code with new ones. The old link and every printed copy of the old QR code stop working at once, so only do this when the owner asks (for example the link was misused). Bookings already made keep their recorded source.

**Side effects:** Replaces the booking link and QR code. The old link and printed codes stop working at once and cannot be restored.

**Inputs:** none.

### set_booking_link_active

**Switch my booking link on or off** · Write

Business owner: switch my booking link and QR code off (active=false) or back on (active=true) without changing the link. While off, the link page says it is no longer active and nothing new is recorded as coming from it.

**Side effects:** Turns the booking link and QR code on or off.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `active` | boolean | yes | true to switch the link on, false to switch it off |

### get_my_plan

**Show my Biznia plan** · Read

Business owner: what I pay Biznia and when — "what does Biznia cost me?", "am I being charged?", "when does the pilot end?". Shows whether my business is still on the free pilot (nothing is charged before Biznia's launch on April 10, 2027), and once Biznia opens its monthly plan: the price, whether I accepted the new terms, when Biznia sent my notice, my plan status and the date of the first charge. When the new terms still need my OK it returns them in full to present.

**Side effects:** None. Reads data only.

**Inputs:** none.

### accept_new_terms

**Record acceptance of published Biznia terms** · Sensitive write

Record the signed-in owner’s acceptance of the current published terms. Only available when the new plan is open. Show the complete terms returned by get_my_plan first. Only after the owner explicitly replies with their full name and “I accept the Biznia Onboarding Terms”, pass that name and the displayed terms_version. This records consent without starting a subscription or charging the owner.

**Side effects:** Records the owner's acceptance of Biznia's published terms with their name and the time. Cannot be undone in chat. Charges nothing. Refused while the monthly plan is closed.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `terms_version` | string | yes | The terms_version returned by get_my_plan |
| `accepted_by` | string | yes | Full name of the person who accepted the terms in this chat |

### start_monthly_plan

**Create a Biznia monthly plan checkout link** · Sensitive write

When the plan is open, create a Stripe checkout session for the business owner after they have accepted the published terms and received the required pricing notice. Confirm CAD 19 per month and the first charge date with the owner first. The owner completes checkout on Stripe. This call does not charge a card. If a subscription is already active, it returns the plan status instead.

**Side effects:** Creates a Stripe checkout page for the CAD $19 per month Biznia plan, a recurring charge. Closed today: no charge before April 10, 2027.

**Inputs:** none.

### manage_monthly_plan

**Manage my Biznia plan billing** · Sensitive write

Business owner: open the secure Stripe billing page for my Biznia plan, to change the card, see invoices or cancel the plan. Only for a business that has started the plan (start_monthly_plan).

**Side effects:** Creates a link to Stripe's billing page, where the owner can change the card or cancel the plan.

**Inputs:** none.

### add_product

**Add a product** · Write

Business owner: add a new product to my business, with a price in CAD dollars (e.g. 25 or 9.99). Optionally a category, a stock quantity, and an image URL.

**Side effects:** Adds a product to the business's live listing.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes |  |
| `description` | string | no |  |
| `price` | number | yes | Price in CAD dollars, 0 or more |
| `category` | string | no |  |
| `stock_quantity` | integer | no | Stock quantity, 0 or more |
| `image_url` | string | no |  |

### set_product_active

**Show or hide a product** · Write

Business owner: activate or deactivate (hide) one of my products so customers can or cannot order it.

**Side effects:** Shows or hides a product.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `product_id` | string | yes |  |
| `active` | boolean | yes |  |

### update_product

**Edit a product** · Write

Business owner: edit one of my existing products (get its id from list_my_products). Change any of: name, description, price (CAD dollars), stock_quantity, image_url. Only the fields provided are changed — omitted fields keep their current values. For image_url, use the Biznia URL from list_my_uploads after uploading via your upload link.

**Side effects:** Changes a product on the live listing.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `product_id` | string | yes |  |
| `name` | string | no |  |
| `description` | string | no |  |
| `price` | number | no | New price in CAD dollars, 0 or more |
| `stock_quantity` | integer | no | New stock quantity, 0 or more |
| `image_url` | string | no | New photo URL for this product — the Biznia URL from list_my_uploads |

### my_business_orders

**My business orders** · Read

Business owner: use whenever the owner asks "show my orders", "any new orders?", "check my order inbox" — lists my most recent product orders with items, totals, fulfilment, and where each came from (web or an AI agent).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no |  |

### set_order_status

**Update order status** · Sensitive write

Business owner: change the status of a product order — processing (being prepared), completed (done / picked up / delivered), or cancelled.

**Side effects:** Changes the order's status. Emails the customer when it is completed or cancelled.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `order_id` | string | yes |  |
| `status` | `processing`, `completed`, `cancelled` | yes |  |

### add_staff

**Add a staff member** · Write

Business owner: add a bookable staff member or resource to my business (a stylist, clinician, therapist, treatment room…). Optionally give their title/role and the service ids they perform right away (from list_my_services); services can also be linked later with assign_service_staff.

**Side effects:** Adds a bookable staff member or resource.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes | Staff member or resource name, e.g. "Maria Lopez" or "Treatment Room 2" |
| `title` | string | no | Optional role/title, e.g. "Senior stylist" |
| `service_ids` | list of string | no | Optional service ids this person performs |

### list_my_staff

**List my staff** · Read

Business owner: list my bookable staff/resources with their active status, the services each performs, and their weekly schedules (including buffer minutes).

**Side effects:** None. Reads data only.

**Inputs:** none.

### assign_service_staff

**Assign staff to a service** · Write

Business owner: link one of my services to a staff member who performs it (or unlink with assigned=false). Customers can only book that staff member for services they are assigned to.

**Side effects:** Links or unlinks a staff member and a service, which changes who customers can book.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | yes |  |
| `staff_id` | string | yes |  |
| `assigned` | boolean | no | true (default) to assign, false to unassign |

### set_staff_schedule

**Set staff schedule** · Write

Business owner: set one staff member's working hours for one service on one weekday — their bookable slots derive from this (run generate_slots afterwards). day_of_week: 0=Sunday .. 6=Saturday. Times are 24h HH:MM. buffer_minutes leaves turnaround time between their appointments (slots are spaced by slot_duration + buffer). Setting a schedule also assigns that service to the staff member.

**Side effects:** Creates or replaces a staff member's hours for one service on one weekday.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `staff_id` | string | yes |  |
| `service_id` | string | yes |  |
| `day_of_week` | integer | yes |  |
| `start_time` | string | yes | HH:MM |
| `end_time` | string | yes | HH:MM |
| `slot_duration_minutes` | integer | no | Appointment length in minutes, 1-480 (default 60) |
| `capacity` | integer | no | Bookings per slot, 1 or more (default 1 — one person, one appointment) |
| `buffer_minutes` | integer | no | Turnaround/setup minutes between appointments (default 0) |

### set_staff_active

**Activate or deactivate a staff member** · Write

Business owner: activate or deactivate (hide from booking) one of my staff members (get ids from list_my_staff). Inactive staff cannot be booked and their schedules no longer generate slots.

**Side effects:** Shows or hides a staff member for booking.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `staff_id` | string | yes |  |
| `active` | boolean | yes |  |

### list_slot_attendees

**List slot attendees** · Read

Business owner: use whenever the owner asks "who is booked into this session/class?", "how full is it?", "how many seats are left?" — lists the bookings in one of my slots, with seats per booking, total seats booked, and seats remaining. Cancelled bookings are excluded.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `slot_id` | string | yes | Slot id of the session to inspect |

### set_slot_capacity

**Set slot capacity** · Write

Business owner: set how many seats/places a session takes. Give slot_id to change ONE already-scheduled session, or configuration_id to change the weekly schedule template (applies to slots generated from now on; slots already on the calendar keep their capacity). Capacity can never be set below the seats already booked into a slot.

**Side effects:** Changes how many places a session has. Never below the places already booked.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `slot_id` | string | no | Change this one scheduled slot |
| `configuration_id` | string | no | Or change this weekly schedule configuration (future slots) |
| `capacity` | integer | yes | New seat capacity |

### list_quote_requests

**My quote & callback inbox** · Read

Business owner: use whenever the owner asks "any quote requests?", "show my enquiries", "any callbacks?" — lists my quote inbox, newest first: job quote requests (with the job description, address, phone, preferred timing, and status) AND callback requests. Callback entries have request_type "callback" and is_callback true — they are NOT quotes; the customer is waiting for a phone call, so call them back. Pass request_type "quote" or "callback" to see only one kind.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no |  |
| `request_type` | `quote`, `callback` | no | Optional: only quote requests or only callback requests (default: both) |

### send_quote

**Send a quote** · Sensitive write

Business owner: reply to a quote request (from list_quote_requests) with a price. Give the total price in CAD dollars, what is included, and optionally how long the quote is valid (valid_until, ISO timestamp) and a proposed slot_id (+ its service) from the business's bookable slots — when the customer accepts a quote with a proposed slot, it converts automatically into a real booking at that time with a payment link for the quoted price. Callback requests cannot be quoted; call those customers back.

**Side effects:** Sends a price to the customer and emails them. If the customer accepts a quote with a proposed time, it becomes a booking.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `quote_id` | string | yes | Quote request id from list_quote_requests |
| `price` | number | yes | Total quoted price in CAD dollars, e.g. 450 or 1299.99 |
| `inclusions` | string | no | What's included in the price (and any notable exclusions) |
| `valid_until` | string | no | Optional ISO timestamp the quote is valid until, e.g. 2026-12-05T23:59:59-05:00 |
| `slot_id` | string | no | Optional: a bookable slot id to propose for the job — acceptance books it |
| `service_id` | string | no | Optional: the service the job belongs to (must match the slot's service when a slot is given) |

### set_quote_request_status

**Mark a quote request or callback handled** · Write

Business owner: mark one of my quote requests or callback requests (from list_quote_requests) as handled or closed once I have dealt with it — it then shows as handled in list_quote_requests. Use status "reopen" to undo. The customer's own quote lifecycle (requested/quoted/accepted/declined) is not changed by this.

**Side effects:** Marks a quote or callback request as handled, closed or reopened in the owner's inbox.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `quote_id` | string | yes | Quote or callback request id from list_quote_requests |
| `status` | `handled`, `closed`, `reopen` | yes |  |

### list_my_reviews

**My reviews** · Read

Business owner: use whenever the owner asks "what are my reviews?", "show my ratings" — lists my business's customer reviews, newest first (reviewer display name — first name or Anonymous, always a verified booking — rating, comment, date, the service or product reviewed, any photo and its hold status, and my reply if I left one), with a summary of how many reviews I have, my average rating, and per-service / per-product averages.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no | How many recent reviews to return (default 20, max 100) |

### request_review

**Ask a customer for a review** · Sensitive write

Business owner: use when the owner asks to nudge one customer for a review ("ask Tuesday's customer for a review"). Give the completed booking_id (from my_business_bookings) OR order_id (from my_business_orders) — Biznia emails that customer ONCE asking for a review; the customer reviews in chat with their own AI assistant. One request per booking/order, and only a completed booking/order can be asked. The customer is never emailed twice about the same visit: asking replaces the automatic reminder email for that booking/order.

**Side effects:** Emails one customer once, asking for a review of a completed booking or order.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | no | A completed booking id from my_business_bookings (provide this OR order_id, not both) |
| `order_id` | string | no | A completed order id from my_business_orders (provide this OR booking_id, not both) |

### reply_to_review

**Reply to a review** · Sensitive write

Business owner: use when the owner wants to answer a customer review ("reply to that 2-star review"). Give the review_id from list_my_reviews and the reply text — the reply shows next to the review for the next customer who asks about the business. One reply per review; the owner cannot edit or delete the customer's review itself.

**Side effects:** Publishes the business's reply beside a customer review. One reply per review.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `review_id` | string | yes | Review id from list_my_reviews |
| `reply` | string | yes | The reply text (max 2000 characters) |

### add_unit

**Add a rental unit** · Write

Business owner: add a rentable unit to my business — a room, suite, cottage, boarding spot or storage unit — with how many guests it fits (capacity) and its base nightly rate in CAD dollars (e.g. 120 for $120/night). Per-date prices and blocked dates are set afterwards with set_rate_calendar.

**Side effects:** Adds a rental unit to the business's live listing.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes |  |
| `description` | string | no |  |
| `capacity` | integer | no | How many guests it fits (default 2) |
| `base_rate` | number | yes | Base nightly rate in CAD dollars, 0 or more |

### list_my_units

**List my rental units** · Read

Business owner: list all rental units on my business (active and inactive), with capacities and base nightly rates.

**Side effects:** None. Reads data only.

**Inputs:** none.

### set_unit_active

**Show or hide a rental unit** · Write

Business owner: activate or deactivate (hide) one of my rental units (get ids from list_my_units) so customers can or cannot book it for stays.

**Side effects:** Shows or hides a rental unit.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `unit_id` | string | yes |  |
| `active` | boolean | yes |  |

### set_rate_calendar

**Set rates or block dates** · Write

Business owner: set the per-night rate and/or block dates for one of my units, for a single date or an inclusive date range (start_date to end_date, YYYY-MM-DD) — e.g. weekend or seasonal pricing with rate, or mark dates unavailable with is_blocked: true (use is_blocked: false to unblock). Provide rate, is_blocked, or both; whichever is omitted is left unchanged on those dates. Rates are in CAD dollars per night.

**Side effects:** Changes nightly prices or blocks dates for a rental unit.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `unit_id` | string | yes |  |
| `start_date` | string | yes | First date, YYYY-MM-DD |
| `end_date` | string | yes | Last date (inclusive), YYYY-MM-DD — same as start_date for a single date |
| `rate` | number | no | Nightly rate in CAD dollars for these dates |
| `is_blocked` | boolean | no | true = nobody can book these nights; false = unblock |

### list_property_bookings

**My property bookings** · Read

Business owner: use whenever the owner asks "who is arriving", "show my stays / property bookings", "who is staying this week" — lists my stay bookings (check-ins, check-outs, guests, totals, payment status, and where each came from), soonest arrival first. By default shows stays checking out today or later; pass from_date (YYYY-MM-DD) to start from a different date.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `from_date` | string | no | YYYY-MM-DD — only stays whose checkout is on/after this date (default today) |
| `limit` | integer | no |  |

### get_stripe_status

**My Stripe payment status** · Read

Business owner: use whenever the owner asks "is my Stripe connected?", "can I take card payments?", "why are my payouts held?", "what does Stripe still need from me?" — shows whether Stripe is connected for MY business, whether charges and payouts are enabled, and the exact outstanding verification requirements (e.g. identity proof of liveness). If Stripe is not connected yet, the result says so and connect_stripe is the next step.

**Side effects:** None. Reads data only.

**Inputs:** none.

### connect_stripe

**Connect Stripe / finish Stripe setup** · Sensitive write

Business owner: use whenever the owner asks "connect Stripe", "set up payments", "finish my Stripe verification", or get_stripe_status shows outstanding requirements — creates my Stripe connected account if I do not have one yet (Accounts v2, Stripe-managed risk, exactly like the Biznia website flow), saves it to my business, and returns a FRESH secure Stripe-hosted onboarding/verification link to open. The link is short-lived and single-use; call this tool again whenever a new one is needed. Identity and bank details are entered only on Stripe-hosted pages.

**Side effects:** Creates a Stripe account for the business if it has none, and returns Stripe's own setup page. Identity and bank details are entered only on Stripe.

**Inputs:** none.

### get_stripe_balance

**My Stripe balance** · Read

Business owner: use whenever the owner asks "what is my Stripe balance?", "how much money is waiting to be paid out?", "have I been paid?" — shows the available and pending balances of MY connected Stripe account, per currency.

**Side effects:** None. Reads data only.

**Inputs:** none.

### get_stripe_payout_link

**Open my Stripe dashboard** · Write

Business owner: use whenever the owner asks "open my Stripe dashboard", "where do I see my payouts?", "I need to update my bank details in Stripe" — returns a secure link into MY Stripe Express dashboard (payouts, bank details, tax forms). If Stripe does not allow a dashboard login link for this account type, it returns a fresh onboarding/account link instead and says so.

**Side effects:** Creates a short-lived link to the business's own Stripe dashboard.

**Inputs:** none.

### refund_payment

**Prepare a refund link for the owner to confirm** · Sensitive write

Business owner: refund a customer for one of MY paid bookings, orders or stays, in full or in part. THIS TOOL DOES NOT MOVE MONEY: it checks the refund and returns confirm_url, a single-use Biznia link (expires in 30 minutes) — give the owner that link; the refund is issued only when the owner opens it and presses Refund. Give booking_id OR order_id OR stay_id (from my_business_bookings / my_business_orders / list_property_bookings) and a reason — the reason is REQUIRED and is recorded, with this refund, in Biznia's refund audit log (every executed refund is logged: who, how much, why). Optional amount (CAD dollars) refunds just that much; omit it to refund everything that has not been refunded yet. A payment can be refunded in several parts but never more than was paid: the amount must be over $0 and no more than what is left refundable (amount paid minus refunds already issued), and an amount over that is refused before any money moves. When confirmed, the refund goes through Stripe (for older destination-charge payments the transfer to my account is reversed too, in proportion for a part refund; newer direct-charge payments refund from my Stripe account directly). The booking/order/stay is marked payment_status "refunded" only once the refunds add up to the full amount paid; until then it is "partially_refunded" and can be refunded further. Only records that belong to my business, are currently paid (or partly refunded), and have a recorded Stripe payment can be refunded — anything else is refused with the reason, and no refund is attempted. If a CUSTOMER asked for a refund, do not use this directly: their request is in list_refund_requests — approve it with approve_refund so the request and the refund stay linked.

**Side effects:** Returns a single-use Biznia page (30 minutes). Money is refunded only when the owner presses Refund on that page. The reason is kept in the refund log.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | no | Booking id to refund (give this OR order_id OR stay_id) |
| `order_id` | string | no | Order id to refund (give this OR booking_id OR stay_id) |
| `stay_id` | string | no | Stay id to refund (give this OR booking_id OR order_id) |
| `reason` | string | yes | REQUIRED: why this refund is being issued, e.g. "customer cancelled due to weather" — recorded in the refund audit log |
| `amount` | number | no | Optional: amount to refund in CAD dollars, e.g. 25 or 40.50. Omit to refund everything not yet refunded. Must be more than 0 and no more than what is left refundable (amount paid minus refunds already issued). |

### list_refund_requests

**My refund request inbox** · Read

Business owner: use whenever the owner asks "any refund requests?", "who wants a refund?" — lists my refund inbox, open requests first: the amount, the customer (name, email, phone), what the refund is for, their reason, and how long it has been waiting. Nothing here has been refunded yet — approve_refund returns a link where the owner confirms the refund, decline_refund refuses it. Pass status to see only one state (requested / approved / declined / superseded).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no | How many requests to return (default 20, max 100) |
| `status` | `requested`, `approved`, `declined`, `superseded` | no | Optional: only requests in this state |

### approve_refund

**Approve a refund request (owner confirms on Biznia)** · Sensitive write

Business owner: approve one of my customers' refund requests (from list_refund_requests). THIS TOOL DOES NOT MOVE MONEY: it checks the request and returns confirm_url, a single-use Biznia link (expires in 30 minutes) — give the owner that link; pressing Refund there EXECUTES the refund in Stripe (for older destination-charge payments the transfer to my account is reversed too; newer direct-charge payments refund from my Stripe account directly), emails the customer, and writes the refund to the audit log linked to their request. Optional amount (CAD dollars) approves a PART refund — less than the customer asked for; omit it to refund the full requested amount. An approval can never refund more than the customer requested or more than is still refundable on the payment, and an amount over that is refused before any money moves. The request closes as approved recording the amount ACTUALLY refunded; the booking/order/stay is marked "refunded" only when the refunds add up to the full amount paid, otherwise "partially_refunded", and the customer can request the rest again later. If the payment is no longer refundable when approval runs (for example I already refunded it in full directly), NO second refund is attempted — the request is marked superseded and the refusal says why.

**Side effects:** Returns a single-use Biznia page (30 minutes). Money is refunded, and the customer emailed, only when the owner presses Refund on that page.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `request_id` | string | yes | Refund request id from list_refund_requests |
| `amount` | number | no | Optional: approve a part refund of this amount in CAD dollars, e.g. 25 or 40.50. Omit to refund the full requested amount. Must be more than 0 and no more than the requested amount (and no more than what is still refundable on the payment). |

### decline_refund

**Decline a refund request** · Sensitive write

Business owner: decline one of my customers' refund requests (from list_refund_requests). No money moves — the payment stays with my business. An optional reason is recorded and emailed to the customer with the outcome. Declining an already-decided request is refused.

**Side effects:** Closes the refund request as declined and emails the customer. No money moves.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `request_id` | string | yes | Refund request id from list_refund_requests |
| `reason` | string | no | Optional reason the customer will see, e.g. "the service was completed as booked" |

### contact_biznia_support

**Contact Biznia support** · Sensitive write

Use whenever the user wants help from Biznia itself (not the business) — a problem with the app, a payment issue the business has not resolved, a complaint, an account question. SENDS a message to Biznia support with the user's account email so Biznia can reply by email. Customers can mention a booking_id or order_id it is about. Business owners use it the same way on the business connector.

**Side effects:** Sends a message to Biznia support with the user's account email so support can reply.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `subject` | string | yes | Short subject |
| `message` | string | yes | What the user needs help with |
| `booking_id` | string | no | Optional (customers): booking it is about |
| `order_id` | string | no | Optional (customers): order it is about |

### update_unit

**Update a rental unit** · Write

Business owner: edit one of my rental units (unit_id from list_my_units) — name, description, guest capacity, or base nightly rate in dollars. Only the fields given change; customers see the change right away. Existing stays keep the price they were booked at. Per-date rates stay with set_rate_calendar.

**Side effects:** Changes a rental unit on the live listing. Existing stays keep their price.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `unit_id` | string | yes |  |
| `name` | string | no |  |
| `description` | string | no |  |
| `capacity` | integer | no | Max guests (1 or more) |
| `base_rate` | number | no | Base nightly rate in CAD dollars |

### update_staff

**Update a staff member** · Write

Business owner: fix a staff member's name or title (staff_id from list_my_staff). Their schedule, services and bookings stay linked. To take someone off the booking page use set_staff_active (nothing is ever deleted).

**Side effects:** Changes a staff member's name or title.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `staff_id` | string | yes |  |
| `name` | string | no |  |
| `title` | string | no | Job title; empty string clears it |

### list_my_customers

**My customers** · Read

Business owner: use whenever the owner asks "who are my customers", "find customer Jane", "my regulars", "customer contact details" — lists everyone who booked, ordered or stayed with my business: name, phone, email, number of bookings/orders/stays, last and next visit, and total paid. Optional search by name, email or phone. Use customer_user_id with my_business_bookings to see one customer's bookings.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `search` | string | no |  |
| `limit` | integer | no | Default 50, max 200 |

### list_my_businesses

**My businesses** · Read

Business owner: use when the owner has more than one business or asks "which business am I managing?" — lists every Biznia business this signed-in account owns and marks the one these tools act on now. Switch with switch_business.

**Side effects:** None. Reads data only.

**Inputs:** none.

### switch_business

**Switch business** · Write

Business owner with several businesses: switch which business all the owner tools act on (business_id from list_my_businesses). Takes effect from the next request and is remembered for this account. Confirm the business name back to the owner.

**Side effects:** Changes which of the owner's businesses the tools act on.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_id` | string | yes |  |

### get_stripe_payouts

**My payouts and transactions** · Read

Business owner: use whenever the owner asks "when was I paid", "show my payouts", "recent transactions", "what came in this week" — lists recent payouts to my bank and recent transactions (payments, refunds, fees) on MY connected Stripe account. Read-only.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no | Items per list (default 10, max 50) |

### request_business_change

**Request or withdraw a business closure or ownership transfer** · Sensitive write

Send Biznia a request to close a listing or transfer it to a new owner, or withdraw a pending request. This tool does not close or transfer the business. For a new request confirm the business and action with the owner, then provide kind and confirm=true. A transfer requires transfer_to_email. Biznia reviews the request and contacts the owner. Use withdraw=true only to withdraw a pending request.

**Side effects:** Asks Biznia to close the listing or transfer it to another owner. Biznia reviews it first. Needs confirm=true. Can be withdrawn while pending.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `kind` | `close`, `transfer` | no |  |
| `transfer_to_email` | string | no | New owner's email (transfer only) |
| `reason` | string | no |  |
| `confirm` | boolean | no | Must be true — only after the owner confirmed |
| `withdraw` | boolean | no | true = withdraw a pending request |

### update_onboarding_application

**Edit my business application** · Write

Use when someone who applied to join Biznia wants to correct their PENDING application before it is reviewed. Needs the request_id from submit_onboarding AND the email the application was submitted with. Editable: business_name, category, contact_name, phone, address, city, description, website, services, hours, notes. The email itself cannot be changed here. An approved or rejected application cannot be edited.

**Side effects:** Corrects a pending application to join Biznia.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `request_id` | string | yes |  |
| `email` | string | yes |  |
| `business_name` | string | no |  |
| `category` | string | no |  |
| `contact_name` | string | no |  |
| `phone` | string | no |  |
| `address` | string | no |  |
| `city` | string | no |  |
| `description` | string | no |  |
| `website` | string | no |  |
| `services` | list of object | no | Replacement services list (name, price, duration) |
| `hours` | object | no |  |
| `notes` | string | no |  |

### flag_review

**Report a review to Biznia** · Sensitive write

Business owner: report one of my reviews (review_id from list_my_reviews) to Biznia for moderation — e.g. not a real customer, abusive, or meant for another business. SENDS A REPORT to Biznia; the review stays up unless Biznia removes it. A reason is required. Owners cannot edit or delete reviews themselves.

**Side effects:** Reports a review to Biznia for moderation. The review stays up unless Biznia removes it.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `review_id` | string | yes |  |
| `reason` | string | yes |  |

### notification_preferences

**My email alert settings** · Write

Business owner: see or change which Biznia alert emails I get. Settings (true = email me): new_booking, booking_changes (cancellations and moves), new_order, refund_requests, low_rating_alerts, quote_requests. With no settings given it only shows the current ones. Customer emails are not affected.

**Side effects:** Changes which alert emails the owner gets. With no settings given it only shows them.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `new_booking` | boolean | no |  |
| `booking_changes` | boolean | no |  |
| `new_order` | boolean | no |  |
| `refund_requests` | boolean | no |  |
| `low_rating_alerts` | boolean | no |  |
| `quote_requests` | boolean | no |  |

### export_business_data

**Export my business data** · Read

Business owner: use when the owner asks to export or back up their data — returns my business profile, services, products, units, staff, all bookings (with customer contact), orders, stays, reviews and customer directory as structured data. Read-only; nothing is emailed.

**Side effects:** None. Reads data only.

**Inputs:** none.

### set_order_tracking

**Update order progress** · Write

Business owner: tell a customer where their order is — stage preparing, ready_for_pickup, out_for_delivery, delivered or picked_up — with an optional note (e.g. "driver arriving 3–4pm") and an https tracking link. The customer sees it in my_orders. Separate from set_order_status (which completes or cancels the order).

**Side effects:** Updates the delivery or pickup stage the customer sees in my_orders.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `order_id` | string | yes |  |
| `stage` | `preparing`, `ready_for_pickup`, `out_for_delivery`, `delivered`, `picked_up` | yes |  |
| `note` | string | no |  |
| `tracking_url` | string | no |  |

### create_business_update

**Post a business update** · Sensitive write

Business owner: post a short, time-limited update that customers see when they ask an AI assistant "what's happening in Sarnia?" — e.g. "Post today's special until 8pm", "Live music Friday 7–10pm, 40 seats", "New product just landed, available this weekend", "Two cleaning slots open tomorrow morning". kind is offer, event, new_product or availability. Every update expires: give ends_at (if omitted it ends at 11:59 PM on its start day, Toronto time; at most 30 days). Times are ISO timestamps or "YYYY-MM-DD HH:MM" in Toronto time. Optional: price (CAD dollars), price_note (e.g. "2 for $10"), location (defaults to the business address), area, family_friendly, capacity, and the customer action — book (with service_id), order (with product_id), quote, callback or visit (default). Posting the same title on the same day again returns the existing update instead of a duplicate. It goes live straight away for approved businesses. Confirm the wording, times and price with the owner before posting.

**Side effects:** Publishes a time-limited offer, event or notice that customers can see at once.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `kind` | `offer`, `event`, `new_product`, `availability` | yes |  |
| `title` | string | yes | Short headline, 3–120 characters, e.g. "Butter chicken lunch special" |
| `details` | string | no | Optional details, up to 1000 characters |
| `starts_at` | string | no | Optional start (default: now). ISO timestamp or "YYYY-MM-DD HH:MM" Toronto time |
| `ends_at` | string | no | When it expires. ISO timestamp, "YYYY-MM-DD HH:MM" Toronto time, or a date (end of that day). Default: end of the start day |
| `price` | number | no | Optional price in CAD dollars, e.g. 12.99 (0 for free) |
| `price_note` | string | no | Optional short price wording, e.g. "2 for $10" or "20% off" |
| `location` | string | no | Optional place, if not the business address |
| `area` | string | no | Optional neighbourhood or town, e.g. "Downtown Sarnia" or "Point Edward" |
| `family_friendly` | boolean | no |  |
| `capacity` | integer | no | Optional seats or spots available |
| `action` | `book`, `order`, `quote`, `callback`, `visit` | no | What the customer can do: book (needs service_id), order (needs product_id), quote, callback or visit (default) |
| `service_id` | string | no | Optional: one of my services (from list_my_services) customers can book for this |
| `product_id` | string | no | Optional: one of my products (from list_my_products) customers can order for this |

### list_my_updates

**My business updates** · Read

Business owner: list my business updates (specials, events, new products, open slots), newest first. By default only live ones (not expired, not cancelled); include_past=true also shows expired and cancelled ones.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `include_past` | boolean | no | Also show expired and cancelled updates |
| `limit` | integer | no | Default 20, max 100 |

### update_business_update

**Change a business update** · Sensitive write

Business owner: change one of my live updates (update_id from list_my_updates) — e.g. "Extend the offer to Sunday" (ends_at), fix the title, details, price, times, place, seats or customer action. Only the fields given change. An update can run at most 30 days. To take one down, use cancel_business_update.

**Side effects:** Changes one of the business's public updates at once.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `update_id` | string | yes |  |
| `kind` | `offer`, `event`, `new_product`, `availability` | no |  |
| `title` | string | no |  |
| `details` | string | no |  |
| `starts_at` | string | no |  |
| `ends_at` | string | no |  |
| `price` | number or null | no | CAD dollars; null removes the price |
| `price_note` | string | no |  |
| `location` | string | no |  |
| `area` | string | no |  |
| `family_friendly` | boolean | no |  |
| `capacity` | integer or null | no |  |
| `action` | `book`, `order`, `quote`, `callback`, `visit` | no |  |
| `service_id` | string or null | no |  |
| `product_id` | string or null | no |  |

### cancel_business_update

**Cancel a business update** · Write

Business owner: take down one of my updates now (update_id from list_my_updates) — e.g. "Cancel Saturday's workshop". Customers stop seeing it straight away. Optional reason, kept for my records. Bookings or orders already made are not cancelled by this; handle those separately.

**Side effects:** Takes one of the business's public updates down at once. Existing bookings and orders are not affected.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `update_id` | string | yes |  |
| `reason` | string | no |  |

### create_coupon

**Create a coupon code** · Write

Business owner: create a coupon or promo code customers can give when they book or order from me — e.g. "Make SAVE20 for 20% off until Sunday", "$10 off orders over $50, first 30 customers", "WELCOME15 for first-time customers only", "10% off deep cleaning only". Give the code (3–20 letters or numbers) and EITHER percent_off OR amount_off (CAD dollars). Optional: min_spend (dollars), starts_at and ends_at ("YYYY-MM-DD HH:MM" Toronto time, ISO, or a date = end of that day), max_uses (total), once_per_customer (default true), first_order_only, applies_to (all, services or products) and service_ids / product_ids to limit it to some items. One code per booking or order (no stacking); I fund the discount and Biznia's fee is worked out on what the customer actually pays. Pair it with create_business_update to tell customers about it ("use SAVE20 until 8pm"). Confirm the code, discount, limits and end time with the owner before creating.

**Side effects:** Creates a discount code customers can use at once. The business funds the discount.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `code` | string | yes | The code customers type, e.g. SAVE20 (3–20 letters/numbers, dashes or underscores; not case-sensitive) |
| `percent_off` | number | no | Percent off, more than 0 and up to 100 (give this OR amount_off) |
| `amount_off` | number | no | Dollars off in CAD, e.g. 10 (give this OR percent_off) |
| `description` | string | no | Optional short note for my records, e.g. "Holiday promo" |
| `min_spend` | number | no | Optional minimum spend in CAD dollars before the code works |
| `starts_at` | string | no | Optional start (default now) |
| `ends_at` | string | no | Optional end. Without one the code runs until I turn it off |
| `max_uses` | integer | no | Optional total number of uses across all customers |
| `once_per_customer` | boolean | no | Each customer can use it once (default true) |
| `first_order_only` | boolean | no | Only for a customer's first booking or order with me (default false) |
| `applies_to` | `all`, `services`, `products` | no | What it works on (default all) |
| `service_ids` | list of string | no | Optional: only these services (from list_my_services) |
| `product_ids` | list of string | no | Optional: only these products (from list_my_products) |

### list_my_coupons

**My coupon codes** · Read

Business owner: list my coupon codes with their terms and how often each has been used (uses, discount given, and money paid with it). By default only active codes; include_inactive=true also shows codes I turned off.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `include_inactive` | boolean | no | Also show codes that were turned off |

### update_coupon

**Change a coupon code** · Write

Business owner: change one of my active coupon codes (coupon_id from list_my_coupons, or the code itself) — e.g. "Extend SAVE20 to Friday", "Cap WELCOME at 50 uses", "Make it 15% instead". Only the fields given change; the code text itself cannot be renamed (turn it off and make a new one). Changes apply to bookings and orders made from now on, not to ones already made.

**Side effects:** Changes a discount code for future bookings and orders.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `coupon_id` | string | no |  |
| `code` | string | no | The code, if no coupon_id |
| `percent_off` | number | no |  |
| `amount_off` | number | no | CAD dollars |
| `description` | string | no |  |
| `min_spend` | number or null | no | CAD dollars; null removes it |
| `starts_at` | string | no |  |
| `ends_at` | string or null | no | null removes the end time |
| `max_uses` | integer or null | no | null removes the cap |
| `once_per_customer` | boolean | no |  |
| `first_order_only` | boolean | no |  |
| `applies_to` | `all`, `services`, `products` | no |  |
| `service_ids` | array or null | no |  |
| `product_ids` | array or null | no |  |

### deactivate_coupon

**Turn off a coupon code** · Write

Business owner: turn off one of my coupon codes now (coupon_id from list_my_coupons, or the code itself) — e.g. "Stop SAVE20". Customers can no longer use it; bookings and orders that already used it keep their discount. The same code can be made again later with create_coupon.

**Side effects:** Turns a discount code off. Bookings and orders that already used it keep the discount.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `coupon_id` | string | no |  |
| `code` | string | no | The code, if no coupon_id |
