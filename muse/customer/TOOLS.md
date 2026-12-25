<!-- Made by muse/build.mjs. Do not edit: change intro.md, effects.json or the server, then run it again. -->
# Biznia connector documentation

Biznia lets a person find, price and book local businesses in Sarnia, Ontario, and order from local shops. It also shows them their own bookings, orders, stays, quotes, payments and reviews. This page documents the customer connector. Business owners use a [separate connector](../business/TOOLS.md).

Biznia is in a free pilot in the Sarnia–Lambton area. The catalogue is small and grows as businesses join.

## Connection

| | |
|---|---|
| Endpoint | `https://biznia-mcp.vercel.app/api/mcp` |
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

55 tools: 22 read, 5 write, 28 sensitive write.

- **Read**: returns data and changes nothing.
- **Write**: changes data the signed-in person controls.
- **Sensitive write**: books or orders, leads to a payment or refund, sends an email or message, publishes, records consent, or cannot be undone. The person should confirm first.

| Tool | What it is | Class |
|---|---|---|
| [`search_services`](#search_services) | Search services | Read |
| [`search_businesses`](#search_businesses) | Search businesses | Read |
| [`get_business_details`](#get_business_details) | Business details | Read |
| [`list_business_staff`](#list_business_staff) | List business staff | Read |
| [`check_availability`](#check_availability) | Check availability | Read |
| [`book_service`](#book_service) | Book a service | Sensitive write |
| [`book_recurring_service`](#book_recurring_service) | Book a recurring service | Sensitive write |
| [`cancel_recurring_series`](#cancel_recurring_series) | Cancel a recurring series | Sensitive write |
| [`book_seats`](#book_seats) | Book seats in a session | Sensitive write |
| [`book_series`](#book_series) | Enroll in a series of sessions | Sensitive write |
| [`my_bookings`](#my_bookings) | My bookings | Read |
| [`cancel_booking`](#cancel_booking) | Cancel a booking | Sensitive write |
| [`write_review`](#write_review) | Write a review | Sensitive write |
| [`edit_review`](#edit_review) | Edit a review | Sensitive write |
| [`my_pending_reviews`](#my_pending_reviews) | My unreviewed bookings | Read |
| [`my_reviews`](#my_reviews) | My reviews | Read |
| [`business_overview`](#business_overview) | Business overview | Read |
| [`prefill_business_from_url`](#prefill_business_from_url) | Draft a business listing from its website | Write |
| [`get_onboarding_terms`](#get_onboarding_terms) | Get the Biznia Onboarding Terms | Read |
| [`submit_onboarding`](#submit_onboarding) | Apply to join Biznia | Sensitive write |
| [`check_onboarding_status`](#check_onboarding_status) | Check my Biznia application status | Read |
| [`request_business_claim`](#request_business_claim) | Claim my business on Biznia | Sensitive write |
| [`verify_business_claim`](#verify_business_claim) | Verify my business claim code | Sensitive write |
| [`search_products`](#search_products) | Search products | Read |
| [`place_order`](#place_order) | Place an order | Sensitive write |
| [`my_orders`](#my_orders) | My orders | Read |
| [`cancel_order`](#cancel_order) | Cancel an order | Sensitive write |
| [`request_quote`](#request_quote) | Request a quote | Sensitive write |
| [`my_quotes`](#my_quotes) | My quotes | Read |
| [`accept_quote`](#accept_quote) | Accept a quote | Sensitive write |
| [`decline_quote`](#decline_quote) | Decline a quote | Sensitive write |
| [`request_callback`](#request_callback) | Request a callback | Sensitive write |
| [`check_date_availability`](#check_date_availability) | Check stay availability | Read |
| [`book_stay`](#book_stay) | Book a stay | Sensitive write |
| [`my_stays`](#my_stays) | My stays | Read |
| [`cancel_stay`](#cancel_stay) | Cancel a stay | Sensitive write |
| [`get_payment_link`](#get_payment_link) | Recover a payment link | Sensitive write |
| [`review_photo_decision`](#review_photo_decision) | Approve or reject a held review photo | Sensitive write |
| [`request_refund`](#request_refund) | Request a refund | Sensitive write |
| [`my_refund_requests`](#my_refund_requests) | My refund requests | Read |
| [`get_my_profile`](#get_my_profile) | My Biznia profile | Read |
| [`update_my_profile`](#update_my_profile) | Update my profile | Write |
| [`export_my_data`](#export_my_data) | Export my data | Read |
| [`delete_my_account`](#delete_my_account) | Delete my account | Sensitive write |
| [`reschedule_booking`](#reschedule_booking) | Move a booking to another time | Sensitive write |
| [`pay_balance`](#pay_balance) | Pay the balance on a booking | Sensitive write |
| [`contact_biznia_support`](#contact_biznia_support) | Contact Biznia support | Sensitive write |
| [`request_review_removal`](#request_review_removal) | Ask to remove my review | Sensitive write |
| [`update_onboarding_application`](#update_onboarding_application) | Edit my business application | Write |
| [`skip_series_dates`](#skip_series_dates) | Pause a recurring series | Sensitive write |
| [`my_payments`](#my_payments) | My payments and receipts | Read |
| [`update_booking_details`](#update_booking_details) | Update booking contact details | Write |
| [`check_coupon`](#check_coupon) | Check a coupon code | Read |
| [`open_booking_link`](#open_booking_link) | Open a business booking link | Write |
| [`whats_happening`](#whats_happening) | What's happening in Sarnia | Read |

## Tool reference

### search_services

**Search services** · Read

Searches the Biznia listings API for local services in the Sarnia, Ontario area — e.g. "find me a cleaner", "who does snow removal", "book a house cleaning", "how much is a deep clean" — and returns matching businesses with prices from their listings. Covers finding, hiring, pricing and booking local services. Optional: open_now=true for businesses open right now (Toronto time), or latitude+longitude to sort nearest-first with distance_km. Each result carries the business's average_rating and review_count (from verified bookings) when it has reviews; pass sort_by_rating=true when the user asks for the best or top-rated, and min_rating when they name a bar (e.g. at least 4 stars).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `query` | string | no | Keywords, e.g. "house cleaning" or "snow removal" |
| `category` | string | no | Optional category filter |
| `open_now` | boolean | no | Optional: only businesses open at the current America/Toronto time (businesses with unknown hours are excluded and counted in unknown_hours_dropped) |
| `latitude` | number | no | Optional, with longitude: sort results nearest-first and include distance_km |
| `longitude` | number | no | Optional, with latitude: sort results nearest-first and include distance_km |
| `sort_by_rating` | boolean | no | Optional: sort best-rated first (businesses with no reviews sort last) |
| `min_rating` | number | no | Optional: only businesses averaging at least this rating (1-5) |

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

### get_business_details

**Business details** · Read

Use to show one business in detail — its profile, services with prices, and review summary — typically after a search, or when the user asks about a specific Sarnia business.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_id` | string | yes | Business id from search results |

### list_business_staff

**List business staff** · Read

Use when the user wants to book with a specific person at a business — a stylist, clinician, therapist, photographer, or a specific room/resource — or asks "who can I book with" at a Sarnia business. Lists the business's bookable staff and the services each performs. Then use check_availability with staff_id and book_service with staff_id to book with that person.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_id` | string | yes | Business id from search results |

### check_availability

**Check availability** · Read

Use whenever the user asks what times are open, when a service is available, or wants to pick a time — checks the real bookable slots for a service on a date (YYYY-MM-DD) and returns the slot ids needed to book. The result also includes the service's intake_questions (ask the user these before booking and pass the answers as intake_answers to book_service) and any deposit_policy that applies. Each slot also says which staff member it belongs to (staff_id/staff_name) when the business has staff; pass staff_id to see only the slots bookable with that person (their own slots plus generic slots).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `service_id` | string | yes |  |
| `date` | string | yes | YYYY-MM-DD |
| `staff_id` | string | no | Optional: only show slots bookable with this staff member (from list_business_staff) |

### book_service

**Book a service** · Sensitive write

Use whenever the user wants to book, reserve or schedule a service. Books a slot (use a slot_id returned by check_availability) and returns a booking confirmation. Ask for the customer's phone number and, for on-site services, the service address, and pass them as customer_phone / service_address; if check_availability returned intake_questions for the service, ask them and pass the answers as intake_answers. To book with a specific person, pass staff_id (from list_business_staff) or pick one of their slots from check_availability — the booking is recorded with that staff member and they can never be double-booked. When the result includes payment.url, give the user that link and make clear the booking is unpaid until they complete checkout; when the business requires a deposit, the link charges only the deposit and the result states the balance due; when payment.status is not_configured or creation_failed, tell them payment will be arranged with the business directly. If the user has a coupon or promo code from this business, pass it as coupon_code: the discount is checked and taken off before the payment link is made, and the result shows the price before and after. One code per booking.

**Side effects:** Creates a booking, emails the business and the customer, and may return a Stripe payment link for the full price or the deposit.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `slot_id` | string | yes | Slot id from check_availability |
| `coupon_code` | string | no | Optional coupon or promo code from this business, e.g. SAVE20 |
| `customer_name` | string | no | Customer's name, if provided |
| `customer_phone` | string | no | Customer's phone number, so the business can reach them about the booking |
| `service_address` | string | no | Address where the service will be performed (for on-site services like cleaning or snow removal) |
| `intake_answers` | object | no | Answers to the service's intake questions (from check_availability), as an object keyed by the exact question text, e.g. {"How many bedrooms?": "3", "Pet on premises?": "Yes, a dog"} |
| `staff_id` | string | no | Optional: book with this staff member (from list_business_staff). A staff member's own slot already implies them; this is for choosing a person on a generic slot. |
| `notes` | string | no | Optional notes for the business (address details, instructions) |

### book_recurring_service

**Book a recurring service** · Sensitive write

Use whenever the user wants a repeating service — e.g. "book a cleaning every two weeks", "weekly snow removal for the season". Books a whole series in one call, anchored on a first slot (use a slot_id from check_availability): each later occurrence is the same weekday and start time, stepped by the frequency. Occurrences whose slot does not exist or is full are SKIPPED and reported, never fail the series. Only the FIRST booked occurrence is charged (its deposit, if the business has a deposit policy, otherwise its full price); later occurrences are booked unpaid and each is paid closer to its date — the result says exactly this. Provide occurrences (2–26) or until_date (YYYY-MM-DD).

**Side effects:** Creates a series of bookings, emails the business and the customer, and may return a Stripe payment link for the first booking only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `first_slot_id` | string | yes | Slot id of the first occurrence, from check_availability |
| `service_id` | string | no | Optional service id; must match the first slot's service |
| `frequency` | `weekly`, `biweekly` | no | How often the service repeats (default weekly; biweekly = every two weeks) |
| `occurrences` | integer | no | How many occurrences to book, including the first |
| `until_date` | string | no | Alternative to occurrences: book every occurrence on or before this date (YYYY-MM-DD) |
| `customer_name` | string | no | Customer's name, if provided |
| `customer_phone` | string | no | Customer's phone number, stored on every booking in the series |
| `service_address` | string | no | Address where the service will be performed, stored on every booking in the series |
| `intake_answers` | object | no | Answers to the service's intake questions, keyed by question text; stored on every booking in the series |
| `notes` | string | no | Optional notes for the business, stored on every booking in the series |

### cancel_recurring_series

**Cancel a recurring series** · Sensitive write

Use whenever the user wants to cancel a recurring booking series (from book_recurring_service) — "cancel my cleaning series", "stop the recurring bookings". Cancels all FUTURE bookings in the series that are still confirmed; past and completed bookings are untouched. Sends one cancellation email to the business and one confirmation to the customer. Use series_id from book_recurring_service or my_bookings.

**Side effects:** Cancels every future confirmed booking in the series and emails both sides. It cannot be restored.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `series_id` | string | yes | Series id from book_recurring_service / my_bookings |

### book_seats

**Book seats in a session** · Sensitive write

Use whenever the user wants to book for a group, a class, a workshop, an event or several people at once — books `seats` places (2 or more; 1 also works) in ONE session/slot for a service, priced per seat (service price × seats), as a single booking. Use a slot_id from check_availability (spots_left shows how many seats remain). When the result includes payment.url, give the user that link (it covers all the seats) and make clear the booking is unpaid until they complete checkout.

**Side effects:** Creates one booking for several places, emails the business and the customer, and may return a Stripe payment link.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `slot_id` | string | yes | Slot id from check_availability |
| `seats` | integer | no | How many seats/places to book in this session (default 2) |
| `customer_name` | string | no | Customer's name, if provided |
| `notes` | string | no | Optional notes for the business (who is coming, instructions) |

### book_series

**Enroll in a series of sessions** · Sensitive write

Use whenever the user wants to enroll in a recurring class, course or run of sessions — e.g. "sign me up for the next 4 Saturday classes". Books the SAME service into its next `sessions` upcoming slots (in date order, on/after start_date or today), `seats` places in each, as separate bookings grouped by a series id in the result. Sessions that are full or unavailable are skipped and reported, never silently dropped. Payment: the result includes ONE payment link covering the FIRST booked session only — the other sessions are booked and unpaid, and the business arranges payment for them; say this clearly to the user.

**Side effects:** Creates bookings in the next sessions of a class or course, emails the business and the customer, and may return a Stripe payment link for the first session only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `service_id` | string | yes | Service id from search_services |
| `sessions` | integer | no | How many upcoming sessions to book (default 4) |
| `seats` | integer | no | Seats per session (default 1) |
| `start_date` | string | no | Optional YYYY-MM-DD: consider sessions on/after this date (default today) |
| `customer_name` | string | no | Customer's name, if provided |
| `notes` | string | no | Optional notes for the business |

### my_bookings

**My bookings** · Read

Use whenever the user asks about their bookings or appointments — "show my bookings", "what do I have booked", "my upcoming appointments", or whether they have paid. Lists the customer's bookings (upcoming first), each with its payment_status ('pending' = not paid yet, 'paid' = payment completed). If an unpaid booking's payment link was lost, get_payment_link recovers it.

**Side effects:** None. Reads data only.

**Inputs:** none.

### cancel_booking

**Cancel a booking** · Sensitive write

Use whenever the user wants to cancel one of their bookings. Cancels by booking_id (from my_bookings). Cancelling SENDS EMAILS: the business is emailed that the customer cancelled, and the customer gets a cancellation confirmation. If the booking was PAID, a refund request is filed with the business automatically (no money moves until the business approves it; pass request_refund=false to skip it) — tell the user this before cancelling a paid booking.

**Side effects:** Cancels the booking and emails both sides. A paid booking also opens a refund request that the business decides. A cancelled booking cannot be restored; the customer books again.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | yes |  |
| `reason` | string | no | Optional reason — shown to the business with the refund request for a paid booking |
| `request_refund` | boolean | no | Paid bookings only: default true files a refund request with the business; false cancels without asking for money back |

### write_review

**Write a review** · Sensitive write

Use whenever the user wants to review or rate a business they used through Biznia. The user must have a COMPLETED booking or a COMPLETED order with that business (get the booking_id from my_bookings or the order_id from my_orders). Rating is a whole number 1-5, with an optional comment. One review per completed booking or order (enforced server-side) — the same customer can review a repeat visit, because each visit is its own booking. The review is for the service on that booking, or the product on that order (derived server-side, never typed). Ask whether to show their first name or stay anonymous (default: first name) — either way the review is labelled as a verified booking. Tell them they can edit the review within 24 hours (edit_review) and that it locks after that. If they have a photo of the visit, ask for its public link (or a Biznia upload link) as photo_url — the photo is HELD for Biznia review before it goes public, so it will not show immediately. The review appears on the business's details (get_business_details).

**Side effects:** Publishes a review of a completed booking or order. A photo is held until Biznia approves it.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | no | A completed booking id from my_bookings (provide this OR order_id, not both) |
| `order_id` | string | no | A completed order id from my_orders (provide this OR booking_id, not both) |
| `rating` | integer | yes | Star rating, whole number 1 (worst) to 5 (best) |
| `comment` | string | no | Optional review text |
| `display_choice` | `first_name`, `anonymous` | no | Optional: show the reviewer's first name (default) or stay anonymous. Either way the review is labelled as a verified booking. |
| `photo_url` | string | no | Optional: a public https link to a photo of the visit (or a Biznia upload link). The photo is held for Biznia review before it goes public. |

### edit_review

**Edit a review** · Sensitive write

Use when the user wants to change a review they already left — a new rating and/or a new comment. Only works within 24 hours of posting the review; after that the review is locked. The user can only edit their own reviews (get the review_id from my_reviews, or from the write_review result). The display choice (first name vs anonymous) and any photo cannot be changed by editing.

**Side effects:** Changes the customer's own public review, within 24 hours of posting it.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `review_id` | string | yes | Review id from the write_review result |
| `rating` | integer | no | Optional: new star rating, whole number 1-5 |
| `comment` | string | no | Optional: new review text |

### my_pending_reviews

**My unreviewed bookings** · Read

Lists completed bookings or orders the user has not reviewed yet, each with its booking/order id, business and service. Check it when the user asks about reviews or mentions a recent visit — mention each unreviewed item once and offer a quick rating; if they decline, do not raise it again in this conversation.

**Side effects:** None. Reads data only.

**Inputs:** none.

### my_reviews

**My reviews** · Read

Use when the user asks about reviews they left themselves ("what did I review?", "show my reviews", "can I still edit my review?"). Lists ONLY their own reviews, newest first — each with its review_id (needed for edit_review), business and service or product reviewed, rating, comment, date, whether it can still be edited and until when (editable_until — reviews lock 24 hours after posting), any reply from the business, and the hold status of a photo they submitted (photo_status: pending_review means held for Biznia review, approved means public, rejected means hidden). Never shows another customer's reviews.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no | How many recent reviews to return (default 20, max 100) |

### business_overview

**Business overview** · Read

Use when someone asks how a Sarnia business is doing, what it offers, its recent bookings, or where its bookings came from (web vs AI agents). For the connected business this includes its booking inbox.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_id` | string | yes |  |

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

### search_products

**Search products** · Read

Searches the Biznia listings API for products from local businesses in Sarnia, Ontario — groceries, takeout food, gifts, pet supplies, retail items — with prices from the listings. For bookable time-based services (cleaning, snow removal, appointments), search_services covers those. Each result carries the selling business's average_rating and review_count (from verified bookings) when it has reviews; pass sort_by_rating=true when the user asks for the best or top-rated, and min_rating when they name a bar (e.g. at least 4 stars).

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `query` | string | no | Keywords, e.g. "cleaning supplies" or "birthday cake" |
| `category` | string | no | Optional category filter (product or business category) |
| `business_id` | string | no | Optional: only products from this business |
| `sort_by_rating` | boolean | no | Optional: sort best-rated first (businesses with no reviews sort last) |
| `min_rating` | number | no | Optional: only businesses averaging at least this rating (1-5) |

### place_order

**Place an order** · Sensitive write

Use whenever the user wants to order or buy products. All items must be from ONE business (use product_ids from search_products); prices and the total are computed from the live listings. Creates the order, and when the business takes card payments the result includes payment.url — give the user that link and make clear the order is unpaid until they complete checkout; when payment.status is not_configured or creation_failed, tell them the order is placed and payment will be arranged with the business directly. If the user has a coupon or promo code from this business, pass it as coupon_code: it is checked before the order is placed and the discount is taken off the total before the payment link is made. One code per order.

**Side effects:** Creates a product order, emails the business and the customer, and may return a Stripe payment link.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `coupon_code` | string | no | Optional coupon or promo code from this business, e.g. SAVE20 |
| `items` | list of object | yes | Products to order, all from the same business |
| `fulfillment` | `pickup`, `merchant_delivery` | no | How the customer gets the order (default pickup). merchant_delivery means the business delivers it themselves. |
| `customer_name` | string | no | Customer's name for the order |
| `customer_phone` | string | no | Customer's phone number, so the business can reach them about the order |
| `customer_email` | string | no | Customer's email, if provided |
| `notes` | string | no | Optional notes for the business (delivery address, instructions) |

### my_orders

**My orders** · Read

Use whenever the user asks about their product orders — "show my orders", "where is my order", "did my order go through", or whether they have paid. Lists the customer's orders (newest first) with items, statuses, and payment_status ('pending' = not paid yet, 'paid' = payment completed). If an unpaid order's payment link was lost, get_payment_link recovers it.

**Side effects:** None. Reads data only.

**Inputs:** none.

### cancel_order

**Cancel an order** · Sensitive write

Use whenever the user wants to cancel one of their product orders. Cancels by order_id (from my_orders). Only a pending, unpaid order can be cancelled here — a paid order needs a refund from the business.

**Side effects:** Cancels a pending, unpaid order and emails the customer. It cannot be restored; the customer orders again.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `order_id` | string | yes |  |

### request_quote

**Request a quote** · Sensitive write

Use whenever the user needs a price for a job that cannot be priced from a listing — trades and on-site work (plumbing, electrical, roofing, landscaping, repairs, contracting). The customer describes the job; the request lands in the business's quote inbox and the business replies with a priced quote the customer can accept here. For instantly bookable priced services use book_service; for products use place_order.

**Side effects:** Sends the job description and contact details to the business, which is emailed.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `business_id` | string | yes | Business id from search results |
| `description` | string | yes | What the job is — what needs doing, size/scope, anything the business needs to price it |
| `service_address` | string | no | Where the work happens (street address) |
| `customer_name` | string | no | Customer's name |
| `customer_phone` | string | no | Customer's phone number, so the business can reach them about the job |
| `preferred_window` | string | no | When they would like it done, e.g. "next week, weekday mornings" or "before Dec 1" |
| `notes` | string | no | Anything else the business should know (access, parking, urgency) |

### my_quotes

**My quotes** · Read

Use whenever the user asks about their quote requests — "show my quotes", "did the plumber reply", "what did they quote me". Lists the customer's quote requests (newest first) with each request's status and, once the business replies, the quoted price, what's included, and how long the quote is valid.

**Side effects:** None. Reads data only.

**Inputs:** none.

### accept_quote

**Accept a quote** · Sensitive write

Use when the user accepts a priced quote from my_quotes. If the business proposed a specific time slot, accepting converts the quote into a real booking at that slot and the result includes payment.url for the quoted price — give the user that link and make clear the booking is unpaid until checkout completes. If no slot was proposed, the acceptance is recorded and the business will contact the customer to schedule — say exactly that; do not claim a booking exists.

**Side effects:** Accepts the quoted price. If the business proposed a time, creates a booking and may return a Stripe payment link. The card is charged only when the customer pays on Stripe's page.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `quote_id` | string | yes | Quote request id from my_quotes |

### decline_quote

**Decline a quote** · Sensitive write

Use when the user turns down a quote (or wants to withdraw a quote request). Declines by quote_id from my_quotes; an optional reason is shown to the business.

**Side effects:** Turns the quote down or withdraws the request. The optional reason is shown to the business.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `quote_id` | string | yes | Quote request id from my_quotes |
| `reason` | string | no | Optional reason the business will see, e.g. "too expensive" or "went with someone else" |

### request_callback

**Request a callback** · Sensitive write

Use when the user wants a business to call them back — professional services (legal, accounting, real estate, insurance, consulting) and any listed business where the first step is a conversation, not a booking or an order. Leaves the customer's name, phone and what it is about in the business's Biznia inbox. For a priced job needing a quote, use request_quote; for a bookable consultation slot, use book_service.

**Side effects:** Sends the customer's name, phone number and topic to the business, which is emailed.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `business_id` | string | yes | Business id from search results |
| `name` | string | yes | Customer's name |
| `phone` | string | yes | Customer's phone number for the callback |
| `topic` | string | yes | What the callback is about, e.g. "selling my house" or "question about my taxes" |
| `message` | string | no | Optional extra detail for the business |

### check_date_availability

**Check stay availability** · Read

Use whenever the user wants to rent a room, unit, suite, cottage, boarding spot or storage space in the Sarnia, Ontario area for specific dates — "is anything free Dec 4 to Dec 7", "rent a room for the weekend", "how much for 3 nights". Checks real date-range availability (a dedicated stay engine, not time slots): returns the units free for the WHOLE range with the per-night rate for every night and the total. Dates are YYYY-MM-DD; the checkout day itself is not charged. Optionally filter by business_id and/or unit_id (from earlier results) and by how many guests must fit.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `check_in` | string | yes | First night, YYYY-MM-DD |
| `check_out` | string | yes | Checkout day, YYYY-MM-DD (not charged) |
| `guests` | integer | no | How many guests must fit (optional) |
| `business_id` | string | no | Optional: only units of this business |
| `unit_id` | string | no | Optional: check one specific unit |

### book_stay

**Book a stay** · Sensitive write

Use whenever the user wants to book or reserve a room, unit or rental for a date range (use a unit_id returned by check_date_availability). The total is computed server-side from the rate calendar — per-night overrides included — never from a quoted price. Include anything the business must know in intake_notes (pet, children, care needs, arrival time). When the result includes payment.url, give the user that link and make clear the stay is unpaid until they complete checkout; when the business requires a deposit, the link charges only the deposit and the result states the balance due; when payment.status is not_configured or creation_failed, tell them payment will be arranged with the business directly.

**Side effects:** Creates a stay booking, holds the dates, emails the business and the customer, and may return a Stripe payment link.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_link_code` | string | no | Optional. The Biznia booking link code (from open_booking_link) when the customer came through this business's own link or QR code. |
| `unit_id` | string | yes | Unit id from check_date_availability |
| `check_in` | string | yes | First night, YYYY-MM-DD |
| `check_out` | string | yes | Checkout day, YYYY-MM-DD (not charged) |
| `guests` | integer | no | Number of guests (default 1) |
| `guest_name` | string | no | Lead guest's name |
| `guest_phone` | string | no | Lead guest's phone number, so the business can reach them |
| `intake_notes` | string | no | Anything the business must know: pet, children, care needs, arrival time, special requests |

### my_stays

**My stays** · Read

Use whenever the user asks about their stays or rentals — "show my stays", "what have I rented", "when is my stay", or whether they have paid. Lists the customer's stay bookings (newest first) with the unit and business, dates, nights, total, status and payment_status ('pending' = not paid yet, 'paid' = payment completed). If an unpaid stay's payment link was lost, get_payment_link recovers it.

**Side effects:** None. Reads data only.

**Inputs:** none.

### cancel_stay

**Cancel a stay** · Sensitive write

Use whenever the user wants to cancel a stay booking. Cancels by stay_id — customers cancel their OWN stay (from my_stays); business owners cancel a stay on their OWN property (from list_property_bookings). Only a confirmed stay can be cancelled, and cancelling frees the dates for other guests. A customer cannot cancel a stay that is already paid here — ask for a refund with request_refund (stay_id from my_stays) instead; the business approves it and the money is refunded through Stripe.

**Side effects:** Cancels a confirmed stay, frees the dates and emails both sides. It cannot be restored.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `stay_id` | string | yes | Stay id from my_stays (customers) or list_property_bookings (owners) |

### get_payment_link

**Recover a payment link** · Sensitive write

Use whenever the user lost the payment link for an UNPAID booking, order or stay — "I lost the payment link", "where do I pay", "send the payment link again". Give exactly one of booking_id (from my_bookings), order_id (from my_orders) or stay_id (from my_stays). Returns the payment link: the original link while it is still open, or a FRESH link for the same booking/order/stay and the same amount when the original expired (Checkout links last 24 hours) — the expired link can no longer be paid, so paying the fresh link cannot double-charge. Only unpaid records can be re-issued: a paid, partly refunded or refunded record is refused, and so is a cancelled booking/order/stay. A payment that already completed in Stripe but has not flipped to paid yet is reported as completed, not re-issued.

**Side effects:** Returns the open Stripe payment link, or creates a new one when the old one has expired. The card is charged only when the customer pays on Stripe's page.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | no | Booking id from my_bookings (give this OR order_id OR stay_id) |
| `order_id` | string | no | Order id from my_orders (give this OR booking_id OR stay_id) |
| `stay_id` | string | no | Stay id from my_stays (give this OR booking_id OR order_id) |

### review_photo_decision

**Approve or reject a held review photo** · Sensitive write

Biznia admin ONLY: use when the Biznia team reviews a customer review photo that is held for approval (photos are held before going public so nobody can post a nude or vulgar image as a review photo). Give the review_id and decision 'approved' (the photo then shows with the review) or 'rejected' (it stays hidden; the review text is unaffected). Only a signed-in Biznia admin can do this — the server refuses everyone else, including business owners.

**Side effects:** Biznia administrators only: approves or rejects a customer's review photo. Everyone else is refused.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `review_id` | string | yes | Review id with a held photo |
| `decision` | `approved`, `rejected` | yes | approved = the photo goes public with the review; rejected = it stays hidden |

### request_refund

**Request a refund** · Sensitive write

Use whenever the user wants money back for one of their PAID bookings, orders or stays (ids from my_bookings / my_orders / my_stays). This only REQUESTS the refund — no money moves until the business approves it. The business is emailed ("Refund requested — approve or decline in Biznia") and sees the request in their refund inbox; track the outcome with my_refund_requests. Only a paid booking, order or stay can be refund-requested; a second open request for the same payment is refused. If part of the payment was already refunded, the request covers only what is left, and the user can request again later for any remainder the business has not refunded. An unpaid booking/order/stay cannot be refunded — cancel it instead.

**Side effects:** Opens a refund request and emails the business. No money moves until the business approves.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | no | Booking id to request a refund for (give this OR order_id OR stay_id) |
| `order_id` | string | no | Order id to request a refund for (give this OR booking_id OR stay_id) |
| `stay_id` | string | no | Stay id to request a refund for (give this OR booking_id OR order_id) |
| `reason` | string | no | Why the refund is being requested — the business sees this when deciding |

### my_refund_requests

**My refund requests** · Read

Use whenever the user asks about refunds they have requested — "show my refund requests", "did they approve my refund", "refund status". Lists the customer's refund requests (newest first) with the amount, the business, the status (requested / approved / declined / superseded), the business's reason when declined, and the Stripe refund reference once approved.

**Side effects:** None. Reads data only.

**Inputs:** none.

### get_my_profile

**My Biznia profile** · Read

Use whenever the user asks what Biznia knows about them or about their account — "show my profile", "what email is my account", "what name do you have for me". Returns the signed-in customer's own account: email, name, phone, member-since date, sign-in methods, counts of their bookings, orders, stays and reviews, and any pending account-deletion request. Read-only.

**Side effects:** None. Reads data only.

**Inputs:** none.

### update_my_profile

**Update my profile** · Write

Use whenever the user wants to change the name or phone number on their Biznia account — "update my name", "change my phone number". Updates only the fields given. Email changes are not done here (the user contacts Biznia support for that). Contact details already given on an existing booking are not changed by this.

**Side effects:** Changes the name or phone number on the customer's own account.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `full_name` | string | no | New full name |
| `phone` | string | no | New phone number |

### export_my_data

**Export my data** · Read

Use whenever the user asks for a copy of their data — "export my data", "download everything Biznia has on me". Returns the signed-in customer's own account details plus all their bookings, orders, stays, reviews, quote/callback requests and refund requests as structured data. Read-only; nothing is emailed.

**Side effects:** None. Reads data only.

**Inputs:** none.

### delete_my_account

**Delete my account** · Sensitive write

Use whenever the user wants to close or delete their Biznia account. SENDS AN ACCOUNT-DELETION REQUEST to Biznia: nothing is deleted immediately — Biznia deletes the account and its personal data within 30 days, except records the law requires us to keep (e.g. payment records). Requires confirm=true after the user has clearly said yes. Withdraw a pending request with withdraw=true. Suggest export_my_data first.

**Side effects:** Sends an account-deletion request to Biznia. Biznia deletes the account and personal data within 30 days, except records the law requires it to keep. Needs confirm=true. Can be withdrawn while pending.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `confirm` | boolean | no | Must be true — only after the user explicitly confirmed they want their account deleted |
| `reason` | string | no | Optional reason |
| `withdraw` | boolean | no | true = withdraw a pending deletion request instead |

### reschedule_booking

**Move a booking to another time** · Sensitive write

Use whenever the user wants to move or reschedule one of their upcoming bookings — "move my cleaning to Friday", "can I change the time". Moves the booking (booking_id from my_bookings) to another open time for the SAME service (and the same staff member, if booked with one): get the new slot_id from check_availability. Payment, deposit, contact details and intake answers stay with the booking — nothing is charged or refunded. SENDS EMAILS: the business and the customer are both emailed the new time. Confirm the new date and time with the user first.

**Side effects:** Moves the booking to another open time and emails both sides. Nothing is charged or refunded.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | yes | Booking id from my_bookings |
| `new_slot_id` | string | yes | slot_id of the new time, from check_availability for the same service |

### pay_balance

**Pay the balance on a booking** · Sensitive write

Use whenever the user wants to pay the remaining balance on a booking where they paid a deposit — "pay the rest", "pay my balance". Returns a Stripe payment link for exactly the balance due (booking_id from my_bookings). Only a deposit-paid booking with a balance due can use it; nothing is charged until the user pays on Stripe's page. Confirm the amount with the user first.

**Side effects:** Creates a Stripe payment link for the balance after a deposit. The card is charged only when the customer pays on Stripe's page.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | yes |  |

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

### request_review_removal

**Ask to remove my review** · Sensitive write

Use whenever the user wants one of their own reviews taken down (review_id from my_reviews). SENDS A REMOVAL REQUEST to Biznia: the review stays up until Biznia removes it (usually within a few days). Within 24 hours of posting, edit_review can change it instead.

**Side effects:** Asks Biznia to take down the customer's own review. It stays up until Biznia removes it.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `review_id` | string | yes |  |
| `reason` | string | no |  |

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

### skip_series_dates

**Pause a recurring series** · Sensitive write

Use when the user wants to pause a recurring booking series for a while — "skip my cleanings while I'm away", "pause until January". Cancels only the series bookings from from_date to to_date (YYYY-MM-DD, inclusive, Sarnia time); bookings after to_date stay. Unpaid occurrences only — a paid occurrence in the window is left alone and reported. SENDS ONE EMAIL to the business and one to the customer. To stop the whole series use cancel_recurring_series.

**Side effects:** Cancels the unpaid bookings of a series inside a date range and emails both sides.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `series_id` | string | yes |  |
| `from_date` | string | yes |  |
| `to_date` | string | yes |  |

### my_payments

**My payments and receipts** · Read

Use whenever the user asks for receipts or their payment history — "show my payments", "I need a receipt". Lists the customer's paid (and refunded) bookings, orders and stays with the amount, date and business, plus a Stripe receipt link where Stripe has one. Read-only.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `limit` | integer | no | Default 10, max 25 |

### update_booking_details

**Update booking contact details** · Write

Use when the user wants to change the phone number, service address or note on one of their UPCOMING bookings (booking_id from my_bookings). Only the fields given change; the time and price do not (use reschedule_booking to move the time). The business sees the new details in their booking inbox.

**Side effects:** Changes the phone number, address or note on the customer's upcoming booking.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `booking_id` | string | yes |  |
| `customer_phone` | string | no |  |
| `service_address` | string | no |  |
| `notes` | string | no |  |

### check_coupon

**Check a coupon code** · Read

Use when the user mentions a coupon, promo or discount code for a Biznia business and wants to know if it works or what it takes off — "does SAVE20 work at Sparkle Cleaning?", "how much is the deep clean with code WELCOME15?". Give business_id and the code; add service_id (for a booking) or items (product_id + quantity, for an order) to see the exact price before and after. Checking does not use up the code — to use it, pass coupon_code to book_service or place_order.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `business_id` | string | yes | Business id from search results |
| `code` | string | yes |  |
| `service_id` | string | no | Optional: price this service with the code |
| `items` | list of object | no | Optional: price these products with the code |

### open_booking_link

**Open a business booking link** · Write

Customer: use FIRST when the customer's message gives a Biznia booking link code or a biznia link like https://.../b/<code> (it comes from a business's own link or QR code, e.g. "My Biznia booking link code is ab3cd4ef5g"). Returns which business it is for. Then help the customer book, order, ask for a quote or book a stay with that business, and pass the same code as booking_link_code on book_service, book_recurring_service, book_seats, book_series, place_order, request_quote, request_callback or book_stay, so the business sees the customer came through its own link.

**Side effects:** Looks up a business's booking link and records that it was opened.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `code` | string | yes | The booking link code, or the whole link |

### whats_happening

**What's happening in Sarnia** · Read

Use when the user asks what's happening, what's on, or what deals, specials or events there are in Sarnia — "what's happening in Sarnia today?", "anything fun this weekend?", "any food specials tonight?", "family events this week under $20". Returns current, not-yet-expired updates posted by verified Biznia businesses themselves (specials and offers, events, new products, open slots), with time, price, place and how to book or order. Filters: when (today, tomorrow, this_weekend, this_week), or from_date/to_date (YYYY-MM-DD); kind (offer, event, new_product, availability); category; area; max_price (CAD dollars; items with no listed price are kept); family_friendly. Default: the next 7 days.

**Side effects:** None. Reads data only.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `when` | `today`, `tomorrow`, `this_weekend`, `this_week` | no | Optional time window (Toronto time). Default: next 7 days |
| `from_date` | string | no | Optional start date YYYY-MM-DD (instead of when) |
| `to_date` | string | no | Optional end date YYYY-MM-DD, inclusive |
| `kind` | `offer`, `event`, `new_product`, `availability` | no |  |
| `category` | string | no | Optional business category, e.g. "restaurant" or "cleaning" |
| `area` | string | no | Optional area or town, e.g. "Downtown" or "Point Edward" |
| `max_price` | number | no | Optional budget in CAD dollars |
| `family_friendly` | boolean | no | Only updates the business marked family-friendly |
| `limit` | integer | no | Default 10, max 25 |
