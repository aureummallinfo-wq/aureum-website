# Aureum Mall lead-capture popup

A standalone, dependency-free popup for Aureum Mall & Residences. `popup.js` injects its own HTML and CSS, so a production page only needs one script tag.

## Files

```text
aureum-popup/
  index.html          Demo page
  popup.js            Self-contained browser popup
  api/
    leads.js           Portable Node/Express/serverless endpoint
  README.md            Setup and integration guide
```

The live Next.js website serves `public/aureum-popup/popup.js`, which is the source of truth: after changing it, copy it to `aureum-popup/popup.js` (a test checks the two match). Its production endpoint is `src/app/api/leads/route.ts`.

## Add it to a website

Host `popup.js` and add this before `</body>`:

```html
<script src="/aureum-popup/popup.js" defer></script>
```

Defaults:

- API: `/api/leads`
- Logo: `/assets/aureum/logo-1.png` (transparent brand asset)
- First automatic opening: 5 seconds
- Additional triggers: 50% page scroll and desktop exit intent
- Dismissal cooldown: 24 hours in `localStorage`

## Configuration

Place a configuration object before the script tag:

```html
<script>
  window.AureumLeadPopupConfig = {
    apiEndpoint: 'https://aureummall.info/api/leads',
  logoUrl: 'https://aureummall.info/assets/aureum/logo-1.png',
    triggerDelay: 5000,
    cooldownHours: 24,
    direction: 'ltr',
    text: {
      title: 'Book Your Free Consultation',
      subtitle: 'Get current pricing and availability from Aureum Mall & Residences.'
    }
  };
</script>
<script src="/aureum-popup/popup.js" defer></script>
```

The same values can be supplied as script data attributes:

```html
<script
  src="/aureum-popup/popup.js"
  data-api-endpoint="/api/leads"
  data-logo-url="/assets/aureum/logo-1.png"
  data-trigger-delay="5000"
  data-cooldown-hours="24"
  defer
></script>
```

### Urdu / RTL preparation

Set `direction: 'rtl'` and replace entries in `text`. All visitor-facing copy is held in the text configuration object; the form layout, select chevrons, close button and error alignment support RTL.

## Public JavaScript API

```js
window.AureumLeadPopup.open();    // Manual opening ignores the cooldown
window.AureumLeadPopup.close();   // Closes and starts the cooldown
window.AureumLeadPopup.destroy(); // Removes markup, styles and listeners
```

## API contract

`POST /api/leads` with JSON:

```json
{
  "name": "Example Buyer",
  "phone": "+923001234567",
  "email": "buyer@example.com",
  "city": "Lahore",
  "interest": "Residential Unit",
  "budget": "1 - 2 Crore",
  "message": "Interested in an inner-facing apartment.",
  "source": "https://aureummall.info/apartments?utm_source=meta",
  "timestamp": "2026-11-30T10:00:00.000Z",
  "utm_source": "meta",
  "utm_medium": "paid_social",
  "utm_campaign": "apartments_launch"
}
```

Successful response:

```json
{ "success": true, "leadId": "uuid" }
```

The endpoint validates Pakistani mobile numbers, rejects a repeated phone number for one hour, applies honeypot/timing checks and never caches responses.

## CRM or webhook delivery

The endpoint sends accepted leads to the existing webhook pipeline:

```env
LEAD_WEBHOOK_URL=https://your-crm.example.com/webhooks/aureum-leads
LEAD_WEBHOOK_SECRET=replace-with-a-long-secret
```

This can point to imlaaK CRM, Aureum CRM, Google Apps Script, n8n, Zapier or another HTTPS webhook. Secrets remain server-side and must never be placed in `popup.js`.

For cross-domain embeds, add allowed origins as a comma-separated server variable:

```env
LEAD_ALLOWED_ORIGINS=https://partner.example.com,https://campaign.example.com
```

The built-in duplicate store is appropriate for the current single-container Hostinger deployment. If the API is later scaled to multiple containers or serverless regions, replace it with a shared Redis/database uniqueness key using normalized phone + one-hour expiry.

## Analytics events

The popup emits:

| Event | When |
|---|---|
| `popup_shown` | Any automatic or manual opening |
| `popup_dismissed` | Close button, overlay click or Escape |
| `form_submitted` | Backend accepts and delivers the lead |

Events are sent to `dataLayer`/GA when available. A successful submission also fires Meta Pixel `Lead` through `fbq` when Pixel is installed.

## Demo and QA

With the Aureum website running locally, open:

```text
http://localhost:3000/aureum-popup/index.html
```

Use **Reset 24-hour cooldown** to clear the demo's localStorage key. In non-production development without `LEAD_WEBHOOK_URL`, accepted leads are printed in the server terminal rather than silently discarded.
