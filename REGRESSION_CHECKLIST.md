# Chatbot Regression Checklist

Use this checklist after flow/routing updates.

## 1) Support Routing
- [ ] Input: `help with visa documents` -> should stay in product flow (not auto-open contact card).
- [ ] Input: `connect me to expert` -> should open Contact Support card.
- [ ] Input: `contact us` -> should open Contact Support card with `WhatsApp Us`, `Contact Us`, `Back`.

## 2) Policy Flow (Generic)
- [ ] Input: `refund policy` -> should show policy type options (Refund/Cancellation/Modification).
- [ ] Select Refund -> should ask existing booking vs general policy info.
- [ ] Choose Existing booking -> should ask booking ID or service (Flight/Hotel/Insurance).
- [ ] Choose General policy info -> should ask service (Flight/Hotel/Insurance).

## 3) Policy Flow (Direct Service)
- [ ] Input: `hotel refund policy` -> should route to hotel policy flow directly.
- [ ] Input: `cancel flight ticket` -> should route to flight policy flow directly.
- [ ] Input: `modify insurance` -> should show insurance modification policy directly.
- [ ] Input: `modify booking` -> should ask service selection.
- [ ] Input: `what does insurance policy cover` -> should not be hijacked by policy flow if no refund/cancel/modify intent.

## 4) Flight/Hotel Policy Subtype Prompts
- [ ] Flight policy path should ask: `Flight Itinerary for Visa` vs `Flight Booking` when subtype is unclear.
- [ ] Hotel policy path should ask: `Hotel Confirmation for Visa` vs `Hotel Booking` when subtype is unclear.

## 5) Travel Documentation Accordions
- [ ] Flight Help Center category panels open/close and all items are reachable.
- [ ] Hotel Help Center category panels open/close and all items are reachable.
- [ ] Insurance Help Center category panels open/close and all items are reachable.
- [ ] Re-opening same service should not stack duplicate nav rows.

## 6) Combo Packages Visibility
- [ ] Combo options are directly visible as list items:
  - Flight + Hotel Package
  - Hotel + Insurance Package
  - Flight + Insurance Package
  - Complete Travel Document Package
- [ ] Options should not appear inside hidden/collapsed accordion-only state.

## 7) Pricing Routing
- [ ] Input: `visa price` -> shows visa pricing/cost flow correctly.
- [ ] Input: `hotel pricing` -> shows hotel pricing card.
- [ ] Input: `insurance cost` -> shows insurance pricing card.
- [ ] Input: `flight itinerary price` -> shows flight pricing card.

## 8) Expert Card Consistency
- [ ] Contact card always shows:
  - `WhatsApp Us`
  - `Contact Us`
  - `Back`
- [ ] `Back` should return to expected service/menu context.

## 9) Final Sanity
- [ ] No JavaScript console errors during above scenarios.
- [ ] Scroll behavior remains stable (no sudden jumps hiding active section).
