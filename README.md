# NETPOINT

A dark, editorial website and content management system for NETPOINT, built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Better Auth, and Cloudflare R2.

## Local setup

1. Install Node.js 20.9 or newer and run `npm install`.
2. Copy `.env.example` to `.env.local` and set the pooled `DATABASE_URL`, direct `DIRECT_URL`, and a new `BETTER_AUTH_SECRET`.
3. The first migration is a no-op baseline for the existing `public` schema; the following migration adds the app's `np_*` tables without changing existing tables or records. Rehearse these migrations on a Neon branch before applying them to the target database.
4. After the branch migration is reviewed, run `npm run db:deploy` and `npm run db:seed`.
5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then run `npm run admin:create` to create the first administrator.
6. Run `npm run dev`.

The public pages degrade to clear empty states when the database is not configured. The contact form and CMS require PostgreSQL. Admin image uploads require an R2 bucket, a bucket-scoped Object Read & Write S3 token, and public reads enabled for the bucket. Set `R2_PUBLIC_URL` to its public base URL. Use a custom domain for production; Cloudflare's `r2.dev` URL is intended for development.

## Production

Configure the environment variables in your hosting provider. Use `DATABASE_URL` for pooled runtime queries and `DIRECT_URL` for Prisma migrations. Run `npm run db:deploy` as a deployment migration step and `npm run build` for the Next.js build. Configure `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, and `NEXT_PUBLIC_SITE_URL` for the production domain. Set `CLOUDFLARE_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_PUBLIC_URL` to enable image uploads. Optional inquiry email notifications use `RESEND_API_KEY`, `CONTACT_NOTIFY_EMAIL`, and `CONTACT_FROM_EMAIL`.

Never commit `.env.local` or other environment files. Public project, partner, and team content must be entered and approved by an administrator; the seed only adds the service categories stated in the project brief and site settings. Use `npm run db:migrate` only when developing a new migration against a disposable local database.
