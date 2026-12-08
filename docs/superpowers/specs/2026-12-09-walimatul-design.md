# walimatul.my — Design Document

Date: 9 December 2026 · Status: draft, waiting for owner approval

## 1. Intent

Bring walimatul.my back as a **SaaS for digital wedding invitations (kad kahwin digital)** in Malaysia. A couple picks a template, fills in their details, pays a small fee and gets a shareable link that guests open on their phones. The owner runs the business mostly from Telegram.

**Why:** a comeback for the walimatul.my brand, aimed at a market where couples share invitations on WhatsApp and want something beautiful, cheap and fast.

## 2. Goals, non-goals, anti-goals

**Goals**
- A couple can go from "choose a template" to "link shared on WhatsApp" in under 15 minutes.
- Three paid packages: Basic RM0.99, Premium RM49, Eksklusif RM79.
- The owner approves payments in Telegram with one tap; everything after that is automatic.
- New templates can be added by the owner from the admin panel, without code changes or redeploying.
- **Mobile-first everywhere:** the guest view, template gallery, editor, couple dashboard and admin panel are designed for a phone first (360 px wide) and then scaled up to tablet and desktop.

**Non-goals (for launch)**
- Automatic payment gateway (FPX, card). Payment is manual through TnG QR. The code keeps payment as its own module so a gateway can replace it later.
- Couple accounts with email and password. Access is a private link plus a passcode.
- Printed cards, video invitations made for the couple, or design services.
- English-first UI. The product is in Bahasa Melayu.

**Anti-goals (failure even if it "works")**
- Invitations that look templated or cheap on a phone.
- A couple losing their draft or their access.
- A fake receipt unlocking a paid package without the owner seeing it.
- Guest personal data kept longer than needed.

## 3. Users

| User | What they do |
|---|---|
| **Couple** (client) | Chooses a template, edits, pays, manages the invitation from their dashboard |
| **Guest** | Opens the link, reads the invitation, RSVPs, leaves a wish, finds the venue |
| **Owner** (admin) | Approves payments in Telegram, adds templates, manages couples |

## 4. Packages

| | **Basic** RM0.99 | **Premium** RM49 | **Eksklusif** RM79 |
|---|---|---|---|
| Templates | 3 basic | All | All, plus Eksklusif-only designs (after launch) |
| Link | `walimatul.my/k/<random>` | `walimatul.my/<custom-name>` | Same as Premium |
| walimatul.my branding | Shown | Removed | Removed |
| RSVP | Up to 50 guests | Unlimited, plus Excel export | Unlimited, plus a personal link per guest |
| Ucapan (wishes wall) | ✗ | ✓ | ✓ |
| Countdown | ✗ | ✓ | ✓ |
| Music, gallery | ✗ | ✓ | ✓, plus video |
| Salam kaut (DuitNow / TnG QR, bank details) | ✗ | ✓ | ✓ |
| Events per invitation | 1 | 1 | Up to 3 (nikah, sanding, bertandang) |
| Live until | 30 days after the wedding date, then deleted | 3 months after the event | 12 months after the event |

**Upgrades:** a couple can upgrade at any time by paying the difference (Basic → Premium RM48.01, Premium → Eksklusif RM30).

## 5. The core flow

```
Choose template → Edit (draft auto-saved) → Submit & choose package
   → Payment page: TnG QR + order code → couple uploads receipt on the web
   → Telegram bot alerts the owner → owner taps ✅ → invitation goes live
   → Order page shows the couple their dashboard link + passcode (and emails it)
   → Couple shares invitation link on WhatsApp → guests RSVP / wish
```

Couples never need Telegram. The Telegram bot is the owner's tool only.

### 5.1 Choose template
- Gallery of templates with a live demo of each on a phone frame.
- Filter by package (Basic templates are marked; premium designs show which package they need).

### 5.2 Edit
- Step-by-step form with a live phone preview beside it (below it on mobile).
- Steps: couple → parents (the inviting hosts) → date & time → aturcara (schedule) → venue (address, Waze, Google Maps) → contacts → extras (music, gallery, salam kaut — locked items show the package they need).
- **Draft without an account:** the draft is saved on the server every few seconds. The couple gets a private draft link (also remembered in their browser) to come back to it.

### 5.3 Submit and pay (web upload, owner approves in Telegram)
1. Couple taps **Terbitkan**, picks a package and enters a WhatsApp number (required) and email (optional). The site creates an order with a code like `WM-4821` and the status `pending_payment`.
2. The **payment page** shows the package, amount, the owner's TnG QR and a reminder to write `WM-4821` in the TnG payment note.
3. The couple pays in TnG and uploads the receipt screenshot on the same page. The order becomes `pending_review`; the page shows *"Resit diterima, sedang disemak ✅"*.
4. The bot sends the owner the receipt with the order code, couple's names, package, amount, WhatsApp number and **✅ Sahkan / ❌ Tolak** buttons.
5. **Sahkan:** order → `paid`, invitation → `live`, package unlocked. The order page (bookmarked by the couple; same private link as their draft) now shows the dashboard link and passcode, and they are emailed if an email was given.
6. **Tolak:** owner picks a reason (amount wrong, receipt unclear, not found). The order page shows the reason and lets the couple upload again.
7. The invitation does **not** go live until the owner approves.
8. The owner can tap the couple's WhatsApp number in the Telegram message to contact them directly.

### 5.4 Couple dashboard
- Opened with the private dashboard link plus a 6-digit passcode.
- One dashboard per invitation.
- Unlimited edits to the invitation until it expires (same editor as 5.2).
- RSVP list and totals (attending / not attending / number of people), Excel export (Premium and up).
- Wishes list, with the ability to hide a wish.
- Share tools: copy link, WhatsApp share, QR code of the invitation.
- Eksklusif: manage guest list and generate personal guest links; manage up to 3 events.
- Upgrade button.
- **Lost passcode:** the couple WhatsApps the owner; the owner sends `/reset WM-4821` to the bot, which creates a new passcode for the owner to pass on. If an email was given, a "forgot passcode" button emails a new one.

### 5.5 Guest view
- Phone-first. Opening animation (e.g. card or envelope opens) → invitation.
- Sections: couple, parents, date, aturcara, venue with Waze/Maps buttons, contacts, add to calendar, RSVP, and — by package — countdown, music, gallery, video, ucapan, salam kaut.
- Personal guest link (Eksklusif) greets the guest by name and pre-fills the RSVP.
- WhatsApp/Telegram/Facebook link preview shows the couple's names, date and template artwork.

### 5.6 After the event
- Expiry reminders by email (7 days and 1 day before) and a banner in the dashboard, with an upgrade or extend offer.
- **Basic:** the invitation and all its data (guest RSVPs, wishes, photos) are deleted 30 days after the wedding date.
- **Premium and Eksklusif:** on expiry the invitation shows a thank-you page; guest data is deleted 30 days after expiry.

## 6. Owner (admin) tools
- **Telegram:** payment approvals, new-order alerts, daily summary.
- **Admin web panel** (mobile-first): orders, invitations, couples, revenue, reassign or reset passcodes, extend expiry, take down an invitation, and **Templat**: add, edit, preview, activate, hide and reorder templates (see section 7).

## 7. Templates and animation
- Template = a layout + a theme (colours, fonts, artwork, animation set) that renders any couple's data. Adding a template means adding artwork and a theme config, not new pages.
- **Templates live in the database**, not in code. The 6 launch templates are seeded rows.
- **Owner adds a template from the admin panel ("Templat"):** name, tier (Basic or premium), colours (rejected if text is hard to read), display and body fonts picked from a preloaded list, upload artwork (hero, divider, pattern), pick an opening animation and an ambient effect from the coded set, preview it on a phone frame with sample data, then set it Draft / Active / Hidden and its order in the gallery.
- New animation *types* still need code; new templates that combine existing animations, colours, fonts and artwork do not.
- Artwork (backgrounds, florals, frames) is AI-generated by the owner. The owner must use an image tool whose licence allows commercial use.
- Layouts and animations are coded: opening card/envelope, falling petals, fade-in on scroll, countdown.
- Launch set: **6 templates** — 3 marked Basic, 3 premium (Premium and Eksklusif get all 6; Eksklusif-only designs come later).
- Every template must look right on a 360 px-wide phone and load quickly on mobile data.

## 8. Approaches considered

**Tech stack**
| Option | Trade-off | Decision |
|---|---|---|
| **Next.js + Supabase (Postgres, storage) on Vercel**, Telegram bot as an API route | React, which the owner already uses; renders pages on the server so WhatsApp link previews work; little server upkeep | **Chosen** |
| React (Create React App) + Express + MySQL, like `tempahan-muar` | Familiar, but a plain React app cannot produce link previews, and the owner hosts and maintains a server | Rejected |
| WordPress / Laravel | Mature, but a new stack for the owner and a poor fit for animated templates | Rejected |

**Payment**
| Option | Trade-off | Decision |
|---|---|---|
| **TnG QR, receipt uploaded on the web, owner approves in Telegram** | No fees, approve from phone, couples need no Telegram; manual and slower at night | **Chosen for launch** (owner's decision) |
| Couple sends the receipt to a Telegram bot (owner's ebook process) | Familiar to the owner, but many couples and parents don't use Telegram | Rejected by owner |
| FPX gateway (ToyyibPay, Billplz) | Instant and automatic, but a fixed fee of around RM1 per sale wipes out the RM0.99 package | Later, swap in behind the same payment module |

**Access**
| Option | Trade-off | Decision |
|---|---|---|
| **Private link + passcode, shown on the order page after approval (and emailed if given)** | No sign-up friction; recovery through the owner or email | **Chosen** (owner's decision) |
| Email/password or Google login | Familiar, but adds a step before the couple sees value | Rejected |

## 9. Timeline

Target **public launch: Wednesday 10 February 2027** (about 9 weeks).

| Phase | Dates | Output |
|---|---|---|
| 0. Foundations | 9–12 Dec | Domain, Next.js app, database, storage, bot created, template system |
| 1. Templates & guest view | 13–24 Dec | 6 templates with animations, guest page, link previews |
| 2. Editor | 25 Dec – 3 Jan | Step-by-step editor, live preview, auto-saved drafts |
| 3. Submit & pay | 4–10 Jan | Orders, payment page with TnG QR, receipt upload, owner's Telegram bot with ✅/❌ approval, publish, passcode delivery |
| 4. Couple dashboard | 11–17 Jan | Passcode login, edits, RSVP list, wishes, share tools, passcode recovery |
| **Soft launch** | 18 Jan | 5–10 real couples, Basic and Premium |
| 5. Package features | 18–31 Jan | Premium features complete; Eksklusif: multiple events, personal guest links, video, custom link; upgrades |
| 6. Admin & automation | 1–7 Feb | Admin panel, template management, expiry reminders, auto-expiry, guest data deletion |
| 7. Public launch | 8–10 Feb | Landing page with demos, pricing page, privacy policy, social content |

## 10. Calls made by the designer (owner to check)
- **Stack:** Next.js + Supabase + Vercel (reason in section 8).
- **Launch date:** 10 February 2027, from the 9-week estimate after the owner chose all three packages over a 1 January launch.
- **6 launch templates** (3 Basic, 3 premium).
- **Invitation stays offline until the owner approves the payment.**
- **Passcode:** 6 digits, stored hashed; 5 wrong tries locks it for 15 minutes.
- **Drafts** are kept 30 days if never submitted, then deleted.
- **Expiry and data deletion** rules in section 5.6.
- **Upgrades** pay the difference.
- **WhatsApp number required, email optional** at submit, so the owner can reach the couple and email can deliver the passcode and reminders.
- **Passcode delivery** on the order page (same private link as the draft), since the bot no longer talks to couples.
- **Photo uploads** are compressed on upload; gallery limit 20 photos (Premium) and 40 (Eksklusif); video by YouTube link, not upload.
- **Language:** BM interface and invitation text.
- **Salam kaut** shows the couple's own QR or bank details; money goes straight to the couple and never passes through walimatul.my.
- **Eksklusif expiry** is 12 months after the event (not after publishing), so it never ends before Premium's.
- **Custom link name** (Premium and up) can be changed until the invitation is first shared; after that, changes go through the owner.
- **Privacy:** a PDPA privacy notice on the RSVP form and the site.
- **Assumption:** the owner still controls the walimatul.my domain.

## 11. Owner decisions (9 Dec 2026)
1. **Payment:** couples upload the TnG receipt on the website; Telegram is the owner's approval tool only.
2. **Basic expiry:** the invitation and its data are deleted 30 days after the wedding date.
3. **All three packages at launch**, launch moved from 1 Jan to 10 Feb 2027.
4. **One dashboard per invitation**, unlimited edits until expiry.
5. **Template artwork AI-generated** by the owner; animations coded.

## 12. Left to the builder
- Database tables and fields, file structure, component design.
- Exact animation timing and effects within each template's style.
- Bot command wording, apart from the messages quoted above.
- Image formats and compression settings.
