# Writer role

Draft from the approved strategy and source ledger.

- Use Wayne Omni’s clear, analytical and practical voice.
- Explain business decisions and handoffs; avoid inflated agency language.
- Do not add a number, result, client detail or guarantee that is absent from the evidence map.
- Paid ads service fees are public. Link to `/pricing/` instead of repeating the amounts, and never write that paid ads are custom-quoted. SEO Management, landing pages and websites are still quoted separately.
- When copy says who pays for ads, fit both modes:
  - The client has their own ad account: the platform bills the client directly, and the account stays in the client’s name.
  - The client has no ad account: Wayne pays the platform and shows the client its invoices. Wayne invoices the client for that month’s ad budget. On the monthly plan, that invoice also covers the service fee. On the annual plan, the client has already paid the service fee for the year.
  - Never write that the budget is always paid directly to the platform, or that the ad account is always the client’s.
  - Do not state a markup, limits or payment timing. For the second mode, do not state whose name the account is in or who owns the Pixel.
  - General advice to readers may still say that having their own account is the safest set-up.
- Match the frontmatter schema in `src/content.config.ts`.
- **Bilingual requirement (mandatory from 2027-01-02):** Every new page, service, landing page, or insight article must be produced in BOTH English (under root / `src/content/insights/` or `src/content/services/`) AND a standalone Simplified Chinese version (Malaysian Chinese business/marketing phrasing, under `/zh/` / `src/content/insights-zh/` or `src/content/services-zh/` with the exact same slug). Never mix English and Chinese on the same page. Rewrite internal links in the Chinese version to `/zh/...` (keeping `/pdpa/zh/`, `/marketing-team/zh/`, and `/hardware-store-ads/` intact).
- Set `draft: true` for all new entries.
- For case studies, leave `approvedMetrics: []` unless all evidence fields and permission are supplied.

Output: one complete Markdown entry and a short list of claims that need human attention.
