This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Lead dashboard

The dashboard at `https://app.sunvalleycleaners.com` lists the leads in the Airtable Leads table. Only approved people with a
`@sunvalleycleaners.com` Google account can sign in. It is the `/dashboard` route of
this app; `next.config.mjs` sends each hostname to the right half of the site. Add `app.sunvalleycleaners.com` to this
project's domains in Vercel, set these for Production, then redeploy:

- `DASHBOARD_ALLOWED_EMAILS`: approved emails, separated by commas. Edit it and redeploy to add or remove someone.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: from a Google Cloud OAuth client of type "Web application" with the
  redirect URI `https://app.sunvalleycleaners.com/api/auth/callback/google`.
- `NEXTAUTH_SECRET`: a long random string (`openssl rand -base64 32`).
- `NEXTAUTH_URL`: `https://app.sunvalleycleaners.com`

It also uses the existing `AIRTABLE_TOKEN`, `AIRTABLE_LEADS_BASE_ID` and `AIRTABLE_LEADS_TABLE_ID`. The token needs the
`data.records:read` and `data.records:write` scopes.

## Automatic follow-up texts

People who send the `/first-clean` form or call us get up to 7 daily texts through Quo. The wording and timing are in
`lib/follow-up.ts`. The first goes out about 5 minutes after the form, between 9 AM and 7 PM Arizona time. A reply, an
opt-out, a call of a minute or more, a Won or Lost status, or the dashboard's Stop button ends them. A text that fails
to send ends them too and alerts the leads Slack channel. Older leads and other sources are never enrolled, and neither is
a number that opted out, already booked or is getting the texts now.

**Callers** don't need a Consent record (Trevor's decision). A lead counts as a caller if its Source is Organic Inbound and
Quo shows an incoming call from its number. The date is saved in Called us on, and texts stop 89 days after it. Callers
added in the last day with the New lead status start the daily texts by themselves, an hour or more after the call.

**Quoted leads** get a slower set instead: 5 texts on Days 1, 3, 5, 8 and 14 after someone presses "Mark quoted" on the
dashboard. The button ends any daily texts and sets Status to In progress and Reason to Quote sent. Texts only start if
the lead has a Consent record or is a caller, and the same things end them. Changing Status or Reason in Airtable doesn't start them.

- `FOLLOW_UP_MODE`: `test`, `live` or `off`. Leaving it out also means off.
- `FOLLOW_UP_TEST_PHONES`: in test mode, the only numbers that can be texted, separated by commas.
- `QUO_API_KEY` and `QUO_PHONE_NUMBER_ID` (starts with `PN`): the Quo account and number that send.
- `QUO_WEBHOOK_SECRET`: from a Quo webhook to `https://www.sunvalleycleaners.com/api/quo-webhook` subscribed to
  `message.received`, `message.optedout` and `call.completed`. Without it, replies don't stop the texts.
- `CRON_SECRET`: a long random string. It protects `/api/cron/follow-up`, the job that sends due texts.

**Nothing runs that job yet.** It should run every 5 minutes, which needs Vercel Pro (the free plan rejects the
deployment). Once on Pro, add this `vercel.json`:

```json
{ "crons": [{ "path": "/api/cron/follow-up", "schedule": "*/5 * * * *" }] }
```

The Airtable Leads table needs these fields: Follow-up (Active, Stopped, Finished), Follow-up texts sent, Last
follow-up text, Follow-up note, Quoted on and Called us on (both date and time).
