# InboxMailer

Simple, reliable web mailer focused on **high inbox deliverability**.

Built with **Next.js 15** + **TypeScript** + **Tailwind CSS** + **Resend**.

## Features (v1)

- Clean web UI to compose and send emails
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

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Resend (transactional email)
- Zod (validation)

## Roadmap

- [ ] Simple password protection polish
- [ ] React Email templates
- [ ] Attachments
- [ ] Sent email history
- [ ] Multi-user support

---

Made for reliable delivery.
