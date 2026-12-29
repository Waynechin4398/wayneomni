---
title: How to track WhatsApp clicks as conversions in Google Ads
category: Google Ads
excerpt: A step-by-step guide for Malaysian businesses to count WhatsApp button clicks as Google Ads conversions, using Google Tag Manager or the Google tag, plus how to check the numbers against real chats.
publishDate: 2026-12-15
authorName: Wayne
authorRole: Strategist and builder, Wayne Omni
draft: false
seoTitle: Track WhatsApp Clicks in Google Ads (Malaysia Guide)
seoDescription: "How to track WhatsApp button clicks as Google Ads conversions with Google Tag Manager or the Google tag, then check them against real WhatsApp chats."
---

In Malaysia, many customers would rather WhatsApp a business than fill in a form. If your Google Ads account only counts form submissions, it can't see most of your enquiries. It may report few conversions, and Google's automated bidding then optimises with very little to go on.

The fix is to count clicks on your WhatsApp buttons as conversions. This guide shows two ways to set it up, how to test it, and how to check whether those clicks turn into real conversations.

## Table of contents

- [The short answer](#the-short-answer)
- [Why WhatsApp tracking matters in Malaysia](#why-whatsapp-tracking-matters-in-malaysia)
- [Before you start](#before-you-start)
- [Method 1: Google Tag Manager](#method-1-google-tag-manager)
- [Method 2: The Google tag on the button](#method-2-the-google-tag-on-the-button)
- [Test that it works](#test-that-it-works)
- [Check clicks against real chats](#check-clicks-against-real-chats)
- [Common mistakes](#common-mistakes)
- [Frequently asked questions](#frequently-asked-questions)

## The short answer

1. Create a **conversion action** in Google Ads for WhatsApp clicks (category: Contact, counting: One).
2. Fire it when someone clicks a link that starts with **wa.me** or **api.whatsapp.com**. In Google Tag Manager, use a **Just Links** click trigger with **Click URL contains wa.me**.
3. **Test** with Tag Assistant before going live.
4. Set it as a **primary** conversion only if WhatsApp chats are a real source of customers for you.
5. Each month, **compare** the click count with the chats your team actually received from ads.

## Why WhatsApp tracking matters in Malaysia

WhatsApp is how a large share of Malaysians communicate. A Department of Statistics survey, [reported by the New Straits Times](https://nst.com.my/amp/news/nation/2023/09/958677/malaysians-mostly-use-whatsapp-and-mobile-data-go-online), counted 13.8 million WhatsApp users among Malaysians aged 15 and above.

For service businesses, that means the WhatsApp button often brings in more enquiries than the contact form. We see the same on our own site: visitors click WhatsApp more often than they send the form. If Google Ads only counts forms, three things go wrong:

- **Reports undercount results**, so good campaigns look bad.
- **Automated bidding** (Maximise conversions, target CPA) optimises for the few form fills and ignores the people who WhatsApp you.
- **You can't compare campaigns**, because the enquiry channel your customers prefer is invisible.

## Before you start

Check these first:

| Item | What you need |
|---|---|
| Google Ads access | Admin or standard access to create conversion actions |
| Website tag | The Google tag or Google Tag Manager installed on every page |
| WhatsApp links | Buttons that link to `https://wa.me/60...` or `https://api.whatsapp.com/send?phone=60...` |
| A test phone | To click the button and confirm the conversion fires |

If your WhatsApp button is a third-party chat widget that opens a pop-up instead of a link, the steps below may not catch it. Check the widget's documentation for a click event, or replace it with a simple link.

## Method 1: Google Tag Manager

This is the easiest option if you already use Google Tag Manager (GTM). It tracks every WhatsApp link on the site without editing each button.

**Step 1: Create the conversion action in Google Ads**

1. Go to **Goals → Conversions → Summary → New conversion action → Website**.
2. Choose to set it up manually. Category: **Contact**. Name: "WhatsApp click".
3. Value: use the same value as a form lead, or leave it blank if you don't value leads.
4. Count: **One** (several clicks from the same person after one ad click usually means one enquiry).
5. Save, and copy the **Conversion ID** and **Conversion label**.

**Step 2: Create the trigger in GTM**

1. In GTM, go to **Variables → Configure** and enable **Click URL**.
2. Create a trigger: type **Click – Just Links**, fire on **Some Link Clicks**, condition **Click URL contains wa.me**.
3. If some buttons use `api.whatsapp.com`, add a second trigger with **Click URL contains api.whatsapp.com**, or use a regex such as `wa\.me|api\.whatsapp\.com`.

Google's [click trigger guide](https://support.google.com/tagmanager/answer/7679320?hl=en-gb) explains the Just Links and All Elements options. Just Links is usually right for WhatsApp buttons.

**Step 3: Create the tag**

1. New tag: **Google Ads Conversion Tracking**.
2. Paste the Conversion ID and label from Step 1.
3. Attach the WhatsApp trigger from Step 2.
4. Make sure a **Conversion Linker** tag fires on all pages.
5. Preview, test (see below), then **Submit** to publish.

## Method 2: The Google tag on the button

If you don't use GTM, Google's guide to [tracking clicks on your website as conversions](https://support.google.com/google-ads/answer/6331304?hl=en) shows how to fire a conversion when a link or button is clicked:

1. Create the conversion action as in Step 1 above, choosing the **Click** option when Google asks how to set up the event snippet.
2. Add the event snippet to the `<head>` of your pages, after the Google tag.
3. Add an `onclick` to each WhatsApp link that calls the conversion function with the link's URL.

This works, but it means editing every button. If your site has WhatsApp links in many places, GTM is easier to maintain.

## Test that it works

Never assume a conversion works because it saved without errors.

1. Use **Tag Assistant** (tagassistant.google.com) or GTM **Preview** mode.
2. Open your site, click the WhatsApp button, and confirm the Google Ads conversion tag fired.
3. Check on a phone too. On mobile, the click opens the WhatsApp app immediately, which is where tracking most often breaks.
4. In Google Ads, the conversion action's status should change from "No recent conversions" to "Recording conversions" within a day or two of real clicks.

## Check clicks against real chats

A click is not a conversation. People tap the button, then change their mind. So once a month, compare:

| Number | Where to find it |
|---|---|
| WhatsApp click conversions from ads | Google Ads → Conversions, filtered to the WhatsApp action |
| Chats received | WhatsApp Business: new chats in the same period |
| Chats from ads | Chats whose first message contains your ad tag (see below) |
| Customers | Your sales records |

**Tip: tag the first message.** Add a prefilled message to your WhatsApp link, for example `https://wa.me/60123456789?text=Hi%2C%20I%20saw%20your%20ad%20about%20aircond%20servicing`. Use a different message for ad landing pages than for the rest of the site. Your team can then see which chats came from ads, even without any extra software.

If clicks are much higher than real chats, check whether the trigger fires on other links, whether the count is set to "Every", or whether bots are clicking.

## Common mistakes

| Mistake | What happens | Fix |
|---|---|---|
| Count set to "Every" | One person clicking three times = three conversions | Use "One" for leads |
| Trigger on All Elements with a loose condition | Clicks on unrelated elements count | Use Just Links + Click URL contains wa.me |
| No Conversion Linker | Conversions missed, especially on Safari | Add the Conversion Linker tag on all pages |
| Page views of a "thank you" page counted as WhatsApp leads | Inflated numbers | Track the click, not a page view |
| WhatsApp set as primary when it's mostly existing customers | Bidding chases the wrong people | Make it secondary, or split new vs existing in the prefilled message |

Tracking is the first area we look at in any account audit. If you want the full list, see our [Google Ads audit checklist](/insights/google-ads-audit-checklist/).

## Frequently asked questions

### Should WhatsApp clicks be a primary conversion?

If most new customers contact you on WhatsApp, yes, so automated bidding learns from them. If WhatsApp is mostly used by existing customers, set it as secondary and keep it for reporting.

### Can I track whether the person actually sent a message?

Not with a website tag. The tag can only see the click. To link messages to ads, use a prefilled message for ad pages and record it on your side, or use a WhatsApp Business API tool that supports conversion tracking.

### Does this work with click-to-WhatsApp ads on Meta?

No. This guide is for clicks on your website from Google Ads. Meta's click-to-WhatsApp ads are tracked inside Meta Ads Manager.

### Will this also show in GA4?

Only if you send a GA4 event too. In GTM, add a GA4 event tag (for example `contact_whatsapp`) on the same trigger and mark it as a key event.

### Can Wayne Omni set this up for me?

Yes. WhatsApp and call tracking is part of Wayne Omni's [Google Ads management](/services/google-ads/), custom-scoped to your website and enquiry flow. AI agents check tracking every day, and Wayne approves every change.

---

**Not sure your WhatsApp clicks are being counted?** [WhatsApp me for a free account check](https://wa.me/601123394398?text=Hi%20Wayne%2C%20I%27d%20like%20a%20free%20Google%20Ads%20tracking%20check.) and I'll tell you what your account is and isn't seeing.
