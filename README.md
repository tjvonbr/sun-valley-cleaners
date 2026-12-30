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
