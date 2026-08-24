# InboxMailer

Simple, reliable web mailer focused on **high inbox deliverability**.

Built with **Next.js 15** + **TypeScript** + **Tailwind CSS** + **Resend** + **React Email**.

## Features

- Clean web UI to compose and send emails
- **React Email templates** (Welcome, Notification, OTP) + raw HTML mode
- **Fully brandable** — brand name, logo, primary color, footer, support link
- **Attachments** (up to 5 files, base64)
- **Sent email log** powered by Resend (status, recipients, timestamps)
- Server-side sending via Resend (API key never exposed)
- High deliverability when domain is properly authenticated (SPF + DKIM + DMARC)
- Optional simple password protection
- Ready for Vercel deployment

## Quick Start

```bash
git clone https://github.com/Dennisbed1234/Inbox-Mailer.git
cd Inbox-Mailer
npm install
```

### 1. Environment variables

Create `.env.local`:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM="InboxMailer <noreply@yourdomain.com>"

# Optional – leave empty for open access
MAILER_PASSWORD=
```

### 2. Domain authentication (critical for inbox delivery)

1. Sign up at [resend.com](https://resend.com)
2. Add and verify your domain
3. Add the SPF + DKIM records Resend provides to your DNS
4. Wait for verification
5. Use an address from that domain in `EMAIL_FROM`

Without domain verification, emails only work with Resend’s test addresses and will have poor deliverability.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Preview React Email templates

```bash
npm run email
```

## Sent email log

Switch to the **Sent log** tab in the UI to see recent emails from your Resend account:

- Subject, recipients, timestamp
- Delivery status (`delivered`, `opened`, `bounced`, etc.)
- Email ID
- Refresh + load more (pagination)

Backed by Resend’s `emails.list` API — no extra database required.

## Templates & Branding

| Template       | Path                          | Customizable props                                      |
|----------------|-------------------------------|---------------------------------------------------------|
| Welcome        | `src/emails/welcome.tsx`      | name, actionUrl, actionLabel, brandName, logoUrl, color |
| Notification   | `src/emails/notification.tsx` | title, message, meta, brandName, logoUrl, color         |
| OTP            | `src/emails/otp.tsx`          | code, expiresInMinutes, brandName, logoUrl, color       |

Shared branding lives in `src/emails/components/brand.tsx`.

In the UI, expand **Branding & customization** when using a template to change:

- Brand name
- Primary color (color picker)
- Logo URL
- Footer text
- Support URL

## Attachments

- Up to 5 files per email
- Files are converted to base64 on the client and sent to Resend
- Works with both templates and raw HTML

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Resend (transactional email)
- React Email (component-based templates)
- Zod (validation)

## Roadmap

- [x] React Email templates
- [x] Brandable / customizable templates
- [x] Attachments
- [x] Sent email history
- [ ] Simple password protection polish
- [ ] Multi-user support

---

Made for reliable delivery.
