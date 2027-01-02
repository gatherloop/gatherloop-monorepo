# Operational Hours

## What it does

Set when the cafe is open, and the order app stops taking payments outside those hours. Each day of the week has its own opening and closing time, or is marked closed. **Special dates** replace the weekly hours on a single day, for a holiday or a private event.

While the cafe is closed, guests can still scan their table's QR code, browse the menu, and fill a cart. They see when you open again, and the **Bayar** button is disabled until then.

## Why it matters

QR codes stay on the tables after the last barista leaves. Without opening hours, a guest could pay for a coffee nobody is there to make, and someone would have to sort out the money the next morning.

## Screenshot

![Operational Hours screenshot](/screenshots/operational-hours.png)

## Key capabilities

- **Different hours every day** — for example 10:00–22:00 on weekdays, 08:00–24:00 on Saturday, and closed on Monday. Times use the 24-hour clock; to stay open until midnight, close at 24:00.
- **Special dates win** — close on 17 August, or open for a few hours on a day you are normally closed. Add a note to remember why. Past dates are removed the next time you save.
- **Guests know when to come back** — the menu and the cart show, for example, "Kami sedang tutup. Buka lagi besok pukul 10:00."
- **Nobody is cut off while paying** — a payment created before closing can still be finished. Only new checkouts are refused.
- **Checked on the server too** — a guest whose page was open since before closing still can't start a payment. Open pages update within about a minute of you opening or closing.
- **Staff can always sell** — these hours only affect the order app, not transactions made in the POS.
- **Your cafe's own timezone** — choose WIB, WITA or WIT, and every opening and closing time follows it, whatever timezone your device uses. The top of the page shows the cafe's current time and whether you are open right now. If that time is wrong, check the timezone.

Hours start and end on the same day, so a shift from 18:00 to 02:00 can't be entered as one range. Every day starts as open all day, so nothing changes until you save your own hours.

Find the page under **Settings → Operational Hours**. Super admins always have access; other [roles](/operations/roles-and-users) need **View** to see it and **Update** to change it.

## For engineers

- Screen: `libs/ui/src/presentation/views/screens/pos/OperationalHoursScreen.tsx`
- Open, closed and next-opening rules: `apps/api/domain/operational_hours_entity.go`
- Checkout rule: `apps/api/domain/operational_hours_service.go`, called from `Checkout` in `apps/api/domain/payment_usecase.go`
- Order app: `libs/ui/src/domain/usecases/operationalStatus.ts` refreshes the status; `ClosedNotice.tsx` in `libs/ui/src/presentation/views/components/operationalHours/` shows it
- Times use the timezone saved in `operational_settings`, not the API host's
- Design doc: `docs/prd-operational-hours.md`
