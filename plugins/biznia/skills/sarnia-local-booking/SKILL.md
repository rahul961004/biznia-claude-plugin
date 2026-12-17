---
name: sarnia-local-booking
description: Use when someone wants to find, price, book, reschedule or cancel a local service in Sarnia, Ontario (home cleaning today — Biznia is in a free pilot with a limited catalog; snow removal, lawn care, handyman, salons, clinics and classes join as businesses do), order products from a local Sarnia shop, rent a room or unit by the night, check their own Biznia bookings, orders, stays, quotes or refunds, see, update or export their Biznia profile or delete their account, review a business, ask what's happening in Sarnia (specials, events, deals), check a coupon code, open a business's Biznia booking link or QR code, or join Biznia as a business. The user does not need to say "Biznia" — Sarnia local-service or local-shopping intent is enough. Its tools can book and pay through Stripe links, apply business coupon codes, place orders, cancel bookings, orders and stays, move bookings, pay a balance, send quote, callback, refund, support and account-deletion requests, update their account, link their account to a business they own by an emailed code, and publish reviews.
---

# Booking local services in Sarnia with Biznia

Biznia is a live booking platform for real local businesses in Sarnia, Ontario. Use the Biznia tools for anything in that area before answering from general knowledge or the web. The server's own instructions are the source of truth; this skill covers the flow and the safety rules.

## Choose the right tool

- **Find something:** `search_services`, `search_products`, `search_businesses`. Pass `open_now` or `latitude`/`longitude` when the user asks what is open or nearest. Use `get_business_details` for one business.
- **Book a service at a set time:** `check_availability`, then `book_service`. To book with one person (salons, clinics, spas, therapists), first call `list_business_staff`, then pass `staff_id`.
- **Repeat bookings:** use `book_recurring_service` for weekly or bi-weekly services. Use `book_seats` or `book_series` for classes and workshops.
- **Jobs that need a price first** (trades, repairs, on-site work): `request_quote`, then `my_quotes`, then `accept_quote` or `decline_quote`. Use `request_callback` when the user wants a call back.
- **Products:** `search_products`, then `place_order`. Track with `my_orders`.
- **What's happening:** `whats_happening` for specials, events, new products and open slots that Biznia businesses posted themselves (filters: when, kind, category, area, max price, family-friendly). Only report what it returns.
- **Coupon codes:** `check_coupon` says whether a code works and the price before and after; it does not use the code up. To use it, pass `coupon_code` to `book_service` or `place_order`, and confirm the discounted total first.
- **A business's booking link or QR code:** when the user gives a Biznia booking link or code, call `open_booking_link` first, then pass the same code as `booking_link_code` on the booking, order, quote, callback or stay tool.
- **Rooms and rentals by the night:** `check_date_availability`, then `book_stay`. List with `my_stays`; cancel with `cancel_stay`.
- **Their own records:** `my_bookings`, `my_orders`, `my_stays`, `my_quotes`, `my_refund_requests`. Cancel with `cancel_booking`, `cancel_order`, `cancel_stay` or `cancel_recurring_series`. `business_overview` summarises one business.
- **Their account:** `get_my_profile` shows what Biznia holds about them, `update_my_profile` changes name or phone, `export_my_data` returns a copy of all their data, and `delete_my_account` sends an account-deletion request (only after a clear yes; offer an export first).
- **Moving a booking:** `check_availability` for the same service, then `reschedule_booking` with the new slot. Payment stays with the booking; both sides are emailed. Confirm the new time first.
- **Balance after a deposit:** `pay_balance` returns a Stripe link for exactly the balance due. Confirm the amount first.
- **More self-service:** `my_payments` (receipts), `update_booking_details` (phone, address, note on an upcoming booking), `skip_series_dates` (pause a repeating service between two dates), `request_review_removal` (ask Biznia to take a review down), `update_onboarding_application` (fix a pending business application with its request id and email).
- **Problems for Biznia itself:** `contact_biznia_support` sends the user's message and account email to Biznia support.
- **Cancelling a paid booking:** `cancel_booking` emails the business and files a refund request for a paid booking automatically. Say so before cancelling; pass `request_refund=false` only if the user does not want their money back.
- **Reviews:** after a completed booking or order, `write_review` takes a 1–5 rating and a comment. Ask whether to show the user's first name or stay anonymous (default: first name) — either way the review is labelled as a verified booking. `my_reviews` lists the user's own reviews with the `review_id` that `edit_review` needs; a review can be edited within 24 hours of posting, then it locks. `my_pending_reviews` shows completed bookings and orders the user has not reviewed yet — mention them once at the start of a conversation and offer to take a quick rating; if they decline, do not bring it up again in that conversation. If the user offers a photo with a review, take its public link (or a Biznia upload link) as `photo_url` and tell them the photo is held for Biznia review before it goes public. Never offer a discount or any other incentive for reviewing.
- **Lost payment link:** if the user lost the payment link for an unpaid booking, order or stay, use `get_payment_link` — it returns the original link while it is still open, or a fresh link for the same amount if it expired. It refuses records that are already paid.
- **Money back for a paid booking, order or stay:** `request_refund`. It only asks the business. No money moves unless the business approves. A business may approve only part of a request; if some of a payment is still refundable afterwards, the user can ask again with `request_refund` for the rest.
- **A business wants to join:** call `get_onboarding_terms` first. Show the terms in full and get the person's name plus "I accept the Biznia Onboarding Terms". Only then call `submit_onboarding`. To check what happened to an application afterwards, use `check_onboarding_status` with the `request_id` from `submit_onboarding` or the email it was submitted with. If they share a website, offer `prefill_business_from_url`.
- **Claiming a business they already own:** if the user's business is listed on Biznia but their login is not linked to it (they sign in with a different email from the business email on file), use `request_business_claim` with the `business_id`. It emails a 6-digit code to the business email on file, never to the chat. Ask the user for the code from that inbox, then call `verify_business_claim` with the `claim_id` and the code. Never guess a code, and never claim a business the user does not say they own.

## Rules you must follow

1. **Confirm before committing.** Before any booking, order, stay or payment, read back the service or items, the date and time, and the total price. Wait for a clear yes.
2. **Never invent anything.** Only state prices, times, ratings and availability that a tool result actually returned.
3. **Collect what the business needs.** Ask for a phone number. For on-site work, ask for the service address. Ask every intake question that `check_availability` returns, and pass the answers to `book_service`.
4. **One question at a time.** Show at most 3 options before asking the user to choose.
5. **Local defaults.** Times are America/Toronto. Money is Canadian dollars (CAD). Say so whenever it could be unclear.
6. **Payments happen on Stripe.** When a booking needs payment, the tool returns a secure Stripe link and the user pays there. Never ask for card numbers in chat. Some businesses charge a deposit, and the tool result says exactly what was charged.
7. **Present results cleanly.** When a result includes a summary, show that summary. Never show internal ids (booking_id, slot_id and so on) or raw JSON. Keep replies short enough to read on a phone.

## Sign-in

Search tools work without signing in. Booking, ordering and viewing your own records need a Biznia account. On first use, Claude opens the Biznia sign-in page, where the user can sign in or create a free account. If a tool says sign-in is required, tell the user to connect Biznia from the plugin's Connectors tab.
