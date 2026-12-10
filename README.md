# Oak City Massage Therapy

The replacement website for Oak City Massage Therapy in Cary and Raleigh. The project uses HTML, CSS, browser JavaScript, and Node.js with no package dependencies.

## Preview locally

Run `npm run preview`, then double-click `preview/index.html` to review every page without a running server. The form can prepare an email draft in this preview. Re-run the command after editing the site.

For the full website, use Node.js 22.10 or later and run `npm start` from this directory. Open [the local site](http://127.0.0.1:4173). Refresh the page after editing assets in `public/`. Restart the server after changing page content, templates, or environment settings.

The homepage and Earthley hero images are illustrative. The Earthley catalog prices come from Oak City’s price sheet and are editable in `content.mjs`. The therapist portraits and office photos are from Oak City Massage. Update shared services, rates, therapists, and offices in `content.mjs`. Page copy and layouts live in `pages.mjs`. Edit archive posts in `blog.mjs`. The earlier local demo is retained in the ignored `website/` folder when present.

## Enable appointment email

The form collects scheduling and contact details. Staff confirm appointments separately. The server does not store requests.

1. Copy `.env.example` to `.env` for local delivery testing, or set the same variables on the Node host.
2. Set `RESEND_API_KEY` and `APPOINTMENT_FROM` using a sender on a [domain verified in Resend](https://resend.com/docs/dashboard/domains/introduction). Keep the API key in the environment.
3. Submit a test request and confirm receipt at `oakcitymassagetherapy@gmail.com`. When the visitor includes an email address, staff can reply directly to it.

## Replace the public site

1. Review this version with Alicia. Confirm services, rates, office hours, directions, contact details, and cancellation terms.
2. Export the Squarespace blog and save a copy of the current DNS records. The new blog serves rewritten summaries for selected posts at their original paths. Add approved full articles and media from the export and decide where to send links for remaining archives. Other legacy blog paths currently redirect to the Squarespace archive. Resolve those redirects before canceling the old site.
3. Deploy the Node server to a staging URL and configure appointment email. Use the host’s assigned port and bind to `0.0.0.0` if the host requires it. Verify both mobile and desktop pages, appointment delivery, directions and legacy links on staging.
4. Connect the existing domain to the new host. Preserve email-related records and verify HTTPS and both the root and `www` addresses. Squarespace can continue to manage the domain if it is the registrar. [Squarespace domain guidance](https://support.squarespace.com/hc/en-us/articles/205845348-What-to-do-with-your-domain-if-you-cancel-your-website)
5. Once the public domain consistently serves the new site and a live test request reaches the inbox, retire the old Squarespace website subscription. Keep the domain registration active.
