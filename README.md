# Wayne Omni website

The Wayne Omnipotent marketing site uses Astro for a fast static frontend, Decap CMS for Git-backed content editing, GitHub for review and version history, and Cloudflare Pages for preview and production deployments.

## Local development

Requirements: Node.js 22 and pnpm 11.

```sh
pnpm install
pnpm dev
```

For local CMS editing, run these in separate terminals:

```sh
pnpm dev
pnpm cms
```

Then open `http://localhost:4321/admin/`.

## Content model

- Services: `src/content/services/`
- Case studies: `src/content/case-studies/`
- Insights: `src/content/insights/`
- Shared site settings: `src/data/site.json`
- Decap CMS: `public/admin/`

The content schemas live in `src/content.config.ts`. Case-study metrics require a value, label, measurement period and evidence reference. Public metrics should also have client permission.

## Article FAQ

An article with an FAQ outputs one `FAQPage`. `src/data/faq-schema.ts` reads it from the article body during the build, so there is nothing to add to the frontmatter.

- The heading is `## Frequently asked questions`, `## FAQ`, `## FAQs`, `## 常见问题` or `## Soalan lazim`. Each question is a `###` heading with its answer below it.
- An answer ends at the next `###` or `##`, at a `---` divider, or at a closing paragraph that starts in bold and links to WhatsApp.
- If an FAQ heading has no readable question, the build prints a `WARN` line with the file name and carries on without the `FAQPage`.

After a build, `node scripts/article-faq-check.mjs` compares every `FAQPage` with the FAQ on the page. It is not in GitHub Actions, so a formatting slip cannot hold up a new article.

## Hardware store landing page

`/hardware-store-ads/` is a standalone Chinese page with its own light layout (`LandingLayout.astro`). `src/data/hardware-store-ads.json` holds its switches:

- `monitoring24h`: keep `false` until MarketingOS really monitors live ChatGPT ad accounts. `true` restores the 24-hour copy in the hero and the hours chart under the comparison table.
- `cases` and `testimonial`: hidden while empty. A case also needs `evidence`, and a testimonial needs `"permission": true`.

After changing a heading, run `node scripts/hardware-store-check.mjs` on a fresh build. It reports characters missing from the heading font; `scripts/build-landing-fonts.sh` rebuilds it.

## Pricing page

`/pricing/` shows the paid ads service fees. Every amount on the page, its meta description and its structured data comes from `src/data/pricing.json`. Change prices there only. The annual plan figures are calculated from the monthly fees and `annualSaving`, the percentage a client saves by paying the service fee for a full year upfront. Landing pages, websites and SEO Management are quoted separately and have no public prices.

The same file holds the ad platform names shown on the cards and in the "Platforms & setup" section (`platforms`), the ticked list of included services (`services`), what is listed as quoted separately beside it (`quotedSeparately`), the ad spend amounts in the worked examples (`examples`) and the amounts in the ad spend picker (`picker`). The Monthly / Annual switch and the picker are plain radio buttons and CSS, so they work without JavaScript.

## Quality checks

```sh
pnpm content:check
pnpm build
pnpm leads:check
node scripts/explorer-check.mjs
node scripts/hardware-store-check.mjs
node scripts/article-faq-check.mjs
```

GitHub Actions runs the first two on pull requests and on `main`.

## Cloudflare Pages

Connect `Waynechin4398/freelancemarketingagency` as a Pages project with:

- Production branch: `main`
- Build command: `pnpm build`
- Build output directory: `dist`
- Node.js: `22`
- Environment variable: `PUBLIC_SITE_URL` set to the final production origin, without a trailing path

Cloudflare Pages will create preview deployments for branches and deploy production after an approved merge to `main`.

## Decap CMS hosted login

Hosted login uses GitHub OAuth through the Cloudflare Pages Functions in `functions/api/auth.js` and `functions/api/callback.js`. Setup steps, the Page SEO section and the review queue for agent pull requests are documented in [docs/content-portal.md](docs/content-portal.md).

## Analytics and launch placeholders

Analytics identifiers, SSM number, business address and final contact destinations are intentionally blank in `src/data/site.json`. Confirm the real values, complete legal review and configure consent before enabling non-essential analytics or advertising tags.

## ChatGPT Ads pixel

Off until `analytics.chatgptPixel` in `src/data/site.json` holds the Pixel ID from Ads Manager. `chatgptPixelDate` is the go-live day (YYYY-MM-DD). The ID turns on the script and the pixel text on `/cookies/`, `/privacy/` and the three `/pdpa/` pages in the same deploy.

- The pixel runs in a hidden page, `/chatgpt-pixel/`, and not in the layouts. OpenAI's script reads the forms on its own page and sends hashed names, emails and phone numbers. That is on by default outside Japan, so keep it away from forms.
- `trackSavedLead()` sends one `lead_created` when `/api/lead` returns an id. Call it in any new form that saves a lead.
- A tap on a WhatsApp, Calendly, phone or email link sends the custom event `whatsapp_click`, `book_call_click`, `phone_click` or `email_click`. It goes by the link's address, so new links need nothing extra. A tap is not a message or a booking. OpenAI can report custom events but cannot optimise a campaign for them.
- Calendly links open Calendly's pop-up on the page (`src/scripts/calendly-popup.ts`). A call booked there sends one `appointment_scheduled`. A call booked in a separate Calendly tab cannot be counted.
- Only `wayneomni.com` and `www.wayneomni.com` send anything. To test a build that has an ID on another host, add `?chatgpt_pixel_test=1` to the address. That sends real events to OpenAI.

## AI-assisted content

The reviewable content process is documented in `.agents/content/`. It separates research, strategy, drafting, SEO and fact review, with a required human approval before merge and deployment.
