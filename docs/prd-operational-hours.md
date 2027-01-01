# PRD: Operational Hours for the Order App

## Problem Statement

A guest can check out from the order app at any time, including when the shop is closed.
`PaymentUsecase.Checkout` (`apps/api/domain/payment_usecase.go`) checks the cart, the table and
stock, but never the time. The only switch is `NEXT_PUBLIC_ORDER_CHECKOUT_ENABLED`, which needs a
deployment to change.

## Alternatives Considered

### Option A: A manual open/closed switch

- ✅ Smallest change.
- ❌ Someone has to remember it twice a day, and forgetting means paid orders nobody prepares.

### Option B: Weekly hours only

- ✅ Runs by itself on normal weeks.
- ❌ A holiday means editing a weekday and remembering to change it back.

### Option C: Weekly hours with special dates (**Recommended**)

- ✅ Runs by itself, and holidays can be entered in advance.
- ✅ Closing unexpectedly is one special date for today.

## Proposed Solution

- **FR-1** Each weekday has one opening and closing time, or is marked closed.
- **FR-2** A special date overrides its weekday: different hours, closed, or open on a day that is
  normally closed.
- **FR-3** Outside operational hours the API rejects new checkouts for every payment method.
- **FR-4** Browsing the menu and editing the cart keep working.
- **FR-5** The table menu and the cart show that the shop is closed and when it next opens.
- **FR-6** Staff manage the schedule from the POS with `operational_hours.view` and
  `operational_hours.update`.

## Design decisions

- **D1: The API enforces the hours; the order app only explains them.** If the status cannot be
  loaded, the order app shows no notice and the API still decides.
- **D2: Opening is inclusive and closing is exclusive.** With 10:00-22:00, checkout works at 10:00
  and is rejected at 22:00.
- **D3: One range per day, never past midnight.** The shop always closes before midnight
  (`docs/prd-daily-transaction-number.md`). `24:00` is a valid closing time, so a day can be open
  throughout.
- **D4: Every weekday starts open all day.** The release changes nothing until real hours are set.
- **D5: Times are in the API host's timezone**, like the business day in
  `docs/prd-daily-transaction-number.md` D6. The public status returns plain date and time text, so
  the guest's device timezone cannot shift it. The POS page shows the server's time, so a wrong host
  timezone is visible.
- **D6: Only new checkouts are blocked.** A payment created before closing stays payable until it
  expires, and checking out again returns that payment.
- **D7: Sales made by staff in the POS are not restricted.**
- **D8: Saving replaces the whole schedule in one transaction**, and drops special dates that have
  passed. Two people saving at once means the last one wins.
- **D9: The public endpoint returns only the current status**, never the schedule or its notes.
- **D10: The read-only `/menu` page shows no notice**, because it has no cart.

## Phased plan

| Phase | Scope | Accepted when |
| --- | --- | --- |
| 1 | Schedule tables, API and permissions | the schedule can be read and replaced through the API |
| 2 | Checkout rejection | a checkout outside hours fails and reserves no stock |
| 3 | POS page | staff can edit the schedule |
| 4 | Order app notices | a closed shop is explained and **Bayar** is disabled |
| 5 | Documentation and e2e | the docs site describes the feature |

## Risks

- **The migration must run before the API is deployed.** Deploy workflows do not run it, and checkout
  reads the new tables.
- **A host on UTC would shift the hours by seven.** Check `timedatectl` on each host before setting
  real hours.

## Out of Scope

- Several ranges per day, hours past midnight, and a last-order cutoff.
- Different hours per table, product or payment method.
