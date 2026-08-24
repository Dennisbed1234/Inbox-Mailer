# InboxMailer

Simple, reliable web mailer focused on **high inbox deliverability**.

Built with **Next.js 15** + **TypeScript** + **Tailwind CSS** + **Resend** + **React Email**.

## Features (v1)

- Clean web UI to compose and send emails
- **React Email templates** (Welcome, Notification, OTP) + raw HTML mode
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

This opens the React Email preview server so you can design and test templates visually.

## Available Templates

| Template       | Path                        | Use case                     |
|----------------|-----------------------------|------------------------------|
| Welcome        | `src/emails/welcome.tsx`    | New user onboarding          |
| Notification   | `src/emails/notification.tsx` | Generic alerts / updates   |
| OTP            | `src/emails/otp.tsx`        | Verification / one-time codes |

You can also send arbitrary HTML from the UI.

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Resend (transactional email)
- React Email (component-based templates)
- Zod (validation)

## Roadmap

- [x] React Email templates
- [ ] Simple password protection polish
- [ ] Attachments
- [ ] Sent email history
- [ ] Multi-user support

---

Made for reliable delivery.
