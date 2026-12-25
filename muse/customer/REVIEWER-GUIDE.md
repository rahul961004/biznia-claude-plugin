# Reviewer guide: Biznia (customer connector)

The sign-in details are given privately in the submission, never in this file. Sign in with the email and password; no code is sent.

**Test business:** "Biznia Review Test Shop". Only the reviewer sign-ins can see it in search. During the review Biznia runs on Stripe's test mode, so **no real money can move**. Every booking, order and stay comes with a Stripe test payment page. Pay there with Stripe's test card 4242 4242 4242 4242, any future expiry date and any three-digit security code. Stripe's test page refuses real cards, so a real Link wallet may not finish there. It has bookable times every day until the end of 2027. Emails go to addresses run by Biznia.

Some results below are refusals. They are the correct answer for a test account and are marked "expected refusal".

## 1. Find and compare

| Ask | Tools | Expect |
|---|---|---|
| Find test services in Sarnia | `search_services` | Three services with prices: cleaning $80, painting class $20, haircut $35 |
| Show Biznia Review Test Shop | `search_businesses`, `get_business_details`, `business_overview` | Profile, services, reviews |
| Who can I book a haircut with? | `list_business_staff` | Sam |
| What times are open for the cleaning next Monday? | `check_availability` | Open times and one question: how many bedrooms |
| Find a test candle | `search_products` | Test candle, $12 |
| What's happening in Sarnia this week? | `whats_happening` | Current local updates, or a clear "nothing listed" |
| Does TEST10 work on the cleaning? | `check_coupon` | 10% off, $72 |

## 2. Book, change and cancel

| Ask | Tools | Expect |
|---|---|---|
| Book the cleaning next Monday at 9, three bedrooms, with TEST10 | `book_service` | A booking number, the price and a Stripe test payment link |
| Book the cleaning every week for four weeks | `book_recurring_service` | Four bookings; any skipped date is listed |
| Skip the second week | `skip_series_dates` | That booking is cancelled, the rest stay |
| Cancel the series | `cancel_recurring_series` | Future bookings cancelled |
| Book the painting class for three people | `book_seats` | One booking, three places, $60 |
| Sign me up for the next four painting classes | `book_series` | Four bookings |
| Show my bookings | `my_bookings` | All of the above with payment status |
| Move my cleaning to Tuesday at 11 | `reschedule_booking` | New time shown |
| Change the phone number on it to 519-555-0102 | `update_booking_details` | New number saved |
| Cancel it | `cancel_booking` | Cancelled |

## 3. Orders and stays

| Ask | Tools | Expect |
|---|---|---|
| Order two test candles for pickup | `place_order` | An order number, total $24, and a payment link |
| Show my orders | `my_orders` | The order and its status |
| Cancel that order | `cancel_order` | Cancelled |
| Is the test guest suite at Biznia Review Test Shop free for two nights next month? | `check_date_availability` | Yes, $200 in total |
| Book it | `book_stay` | A stay number and a payment link |
| Show my stays, then cancel it | `my_stays`, `cancel_stay` | Cancelled, dates free again |

## 4. Quotes and callbacks

| Ask | Tools | Expect |
|---|---|---|
| Ask the test shop for a price to clean an office | `request_quote` | Request sent |
| Show my quotes | `my_quotes` | The new request and priced quotes at $150 |
| Accept the first $150 quote | `accept_quote` | Accepted; the shop will contact you about a time |
| Decline another one | `decline_quote` | Declined |
| Ask the shop to call me | `request_callback` | Request sent |

## 5. Payments and refunds

| Ask | Tools | Expect |
|---|---|---|
| Book a haircut with Sam on Tuesday | `book_service` | A booking number and a Stripe test payment link for $35. Pay it with the test card |
| Did my payment go through? | `my_bookings` | Paid |
| Show my payments | `my_payments` | The $35 payment with a Stripe receipt link. Older $80 visits are sample records, so they have no receipt |
| Send the payment link for my unpaid booking | `get_payment_link` | The payment link for a booking that is not paid yet |
| Pay the balance on my booking | `pay_balance` | Expected refusal: no balance is due. A balance exists only after a deposit is paid |
| Ask for a refund on the haircut | `request_refund` | Request opened for $35. No money moves until the shop approves it in the business connector |
| Show my refund requests | `my_refund_requests` | The request and its status |

## 6. Reviews

| Ask | Tools | Expect |
|---|---|---|
| Do I have anything to review? | `my_pending_reviews` | Finished test visits |
| Five stars, great work | `write_review` | Review posted on the hidden test shop |
| Make it four stars | `edit_review` | Changed |
| Show my reviews | `my_reviews` | The review |
| Ask Biznia to take it down | `request_review_removal` | Request sent; the review stays until Biznia acts |
| Approve the photo on that review | `review_photo_decision` | Expected refusal: Biznia administrators only |

## 7. Account and help

| Ask | Tools | Expect |
|---|---|---|
| Show my profile | `get_my_profile` | Name, email, phone |
| Change my phone to 519-555-0103 | `update_my_profile` | Saved |
| Export my data | `export_my_data` | The account's own records only |
| Send Biznia support a test message | `contact_biznia_support` | Message sent |
| Delete my account | `delete_my_account` | A request is recorded after you confirm. **Then ask to withdraw it**, so the test account stays open |

## 8. Joining Biznia and claiming a business

| Ask | Tools | Expect |
|---|---|---|
| Show the terms for joining Biznia | `get_onboarding_terms` | The full terms |
| Draft a listing from https://biznia.ca | `prefill_business_from_url` | A draft and a list of what is missing. Nothing is submitted |
| I accept the terms; submit "Reviewer Test Bakery" | `submit_onboarding` | A request number. Biznia reads every application and will reject this one as a test |
| Change its phone number | `update_onboarding_application` | Saved |
| What is its status? | `check_onboarding_status` | Pending |
| Claim Biznia Review Test Shop | `request_business_claim` | Expected refusal: the shop already has an owner |
| Use claim code 000000 | `verify_business_claim` | Expected refusal: a real code goes only to the business's own inbox |

## 9. Booking links

| Ask | Tools | Expect |
|---|---|---|
| My Biznia booking link code is xxxxxxxxxx | `open_booking_link` | "Not found" for a made-up code. With a code from the business connector's `Show my booking link`, the shop's name |
