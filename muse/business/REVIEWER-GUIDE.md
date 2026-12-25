# Reviewer guide: Biznia for Business

The sign-in details are given privately in the submission, never in this file. Sign in with the email and password; no code is sent. The account owns one business, "Biznia Review Test Shop".

Only the reviewer sign-ins can see this shop in search. During the review Biznia runs on Stripe's test mode and the shop has a Stripe test account, so **no real money can be charged, refunded or paid out**. Emails go to addresses run by Biznia. Please change only this shop.

Some results below are refusals. They are the correct answer for a test account and are marked "expected refusal".

## 1. Listing

| Ask | Tools | Expect |
|---|---|---|
| Which business am I managing? | `my_business`, `list_my_businesses` | Biznia Review Test Shop |
| Switch to it | `switch_business` | It stays selected |
| Find it in search | `search_businesses` | Listed, because this sign-in owns it |
| Change our description to "Test shop for reviewers" | `update_business_profile` | Saved |
| Show my services | `list_my_services` | Three test services |
| Add a service "Window cleaning", $50, 60 minutes | `add_service` | Added |
| Make it $55, then hide it | `update_service`, `set_service_active` | Changed, then hidden |
| Show my products; add "Test mug", $15 | `list_my_products`, `add_product` | Added |
| Make it $16, then hide it | `update_product`, `set_product_active` | Changed, then hidden |
| Give me a photo upload link, then replace it | `get_my_upload_link`, `rotate_upload_link` | A link, then a new one |
| Show uploaded photos | `list_my_uploads` | A list, empty at first |

## 2. Schedule and staff

| Ask | Tools | Expect |
|---|---|---|
| Show my weekly hours | `list_my_schedules` | Hours for each service |
| Open window cleaning on Mondays 9 to 12 | `set_schedule` | Saved |
| Open times for the next 30 days | `generate_slots` | Number of new times |
| Show next Monday's times | `list_slots` | Times with places taken |
| Block the first one, then open it again | `block_slot`, `unblock_slot` | Blocked, then open |
| Let 12 people into next Monday's painting class | `set_slot_capacity` | 12 places |
| Who is in that class? | `list_slot_attendees` | People booked, or none |
| Ask customers "Any pets?" when they book cleaning | `define_intake_questions` | Saved |
| Take a 25% deposit on the cleaning, then remove it | `set_deposit_policy` | Saved, then cleared |
| Show my staff; add Alex, stylist | `list_my_staff`, `add_staff` | Added |
| Alex does haircuts, Mondays 10 to 2 | `assign_service_staff`, `set_staff_schedule` | Saved |
| Rename Alex to Alexa, then hide Alexa | `update_staff`, `set_staff_active` | Changed, then hidden |

## 3. Bookings, orders and stays

Use the customer connector's test account to make a booking, order and stay first, or use the finished test visits already there.

| Ask | Tools | Expect |
|---|---|---|
| Show my bookings | `my_business_bookings` | Test bookings with contact details |
| Mark the newest booking completed | `set_booking_status` | Completed |
| Show my orders; mark the newest as being prepared | `my_business_orders`, `set_order_status` | Changed |
| Tell the customer it is ready for pickup | `set_order_tracking` | Saved |
| Show my customers | `list_my_customers` | The test customer |
| Show my units; add "Test cabin", $90 a night | `list_my_units`, `add_unit` | Added |
| Make it $95, then hide it | `update_unit`, `set_unit_active` | Changed, then hidden |
| Block the guest suite on one date | `set_rate_calendar` | Blocked |
| Who is staying? | `list_property_bookings` | Test stays, if any |
| Cancel a stay | `cancel_stay` | Cancelled |

## 4. Quotes and reviews

| Ask | Tools | Expect |
|---|---|---|
| Any quote requests? | `list_quote_requests` | Test requests |
| Send $120 on a new one | `send_quote` | Sent |
| Mark another as handled | `set_quote_request_status` | Handled |
| Show my reviews | `list_my_reviews` | Reviews from the customer test |
| Ask for a review of a finished visit | `request_review` | One email to the test customer |
| Reply "Thank you!" | `reply_to_review` | Reply posted |
| Report that review | `flag_review` | Report sent; the review stays up |

## 5. Refunds and Stripe

First make a paid booking: in the customer connector, book a haircut ($35), pay on the Stripe test page with card 4242 4242 4242 4242, any future expiry date and any three-digit security code, then ask for a refund. The $80 visits are sample records with no payment behind them, so pressing Refund for one of those fails.

| Ask | Tools | Expect |
|---|---|---|
| Any refund requests? | `list_refund_requests` | Open test requests |
| Approve the $35 one | `approve_refund` | A single-use Biznia page. **No money has moved.** Pressing Refund there sends the test refund, and the booking then shows as refunded |
| Decline an $80 one | `decline_refund` | Declined |
| Refund a booking paid with the test card; reason "test" | `refund_payment` | The same kind of page |
| Is Stripe connected? | `get_stripe_status`, `get_stripe_balance`, `get_stripe_payouts` | Connected, with test balances and transactions |
| Connect Stripe; open my payouts page | `connect_stripe`, `get_stripe_payout_link` | Links to Stripe's test pages for this shop |

## 6. Coupons, updates and booking link

| Ask | Tools | Expect |
|---|---|---|
| Make SAVE20 for 20% off until Sunday | `create_coupon` | Created |
| Show my coupons; cap it at 50 uses; stop it | `list_my_coupons`, `update_coupon`, `deactivate_coupon` | Changed, then off |
| Post "Open house" for tomorrow 2 to 4 pm | `create_business_update` | Posted, hidden from the public |
| Show my updates; move it to 5 pm; take it down | `list_my_updates`, `update_business_update`, `cancel_business_update` | Changed, then down |
| Show my booking link | `get_my_booking_link` | A link and QR code |
| Turn it off and on, then replace it | `set_booking_link_active`, `rotate_booking_link` | A new link; the old one stops |

## 7. Account, plan and Biznia

| Ask | Tools | Expect |
|---|---|---|
| What does Biznia cost me? | `get_my_plan` | Free pilot; nothing charged before April 10, 2027 |
| Accept the new terms; start the plan | `accept_new_terms`, `start_monthly_plan` | Expected refusal: the plan is not open yet |
| Manage my plan | `manage_monthly_plan` | "You don't have a plan to manage" |
| Is Biznia working for me? | `my_proof_report` | Searches, bookings and orders by source |
| Stop low-rating emails, then turn them on | `notification_preferences` | Saved |
| Export my business data | `export_business_data` | This shop's records only |
| Send Biznia support a test message | `contact_biznia_support` | Message sent |
| Ask to close the listing | `request_business_change` | A request is recorded after you confirm. **Then ask to withdraw it** |

## 8. Joining Biznia

| Ask | Tools | Expect |
|---|---|---|
| Show the terms for joining | `get_onboarding_terms` | The full terms |
| Draft a listing from https://biznia.ca | `prefill_business_from_url` | A draft. Nothing is submitted |
| I accept the terms; submit "Reviewer Test Bakery" | `submit_onboarding` | A request number. Biznia will reject it as a test |
| Change its phone number; check its status | `update_onboarding_application`, `check_onboarding_status` | Saved; pending |
| Claim Biznia Review Test Shop | `request_business_claim` | Expected refusal: it already has an owner |
| Use claim code 000000 | `verify_business_claim` | Expected refusal: a real code goes only to the business's own inbox |
