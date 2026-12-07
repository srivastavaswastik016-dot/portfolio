# Tanya Srivastava — Makeup & Hair

A one-page portfolio and booking site. It is plain HTML, CSS and JavaScript, with no build step.
Every booking enquiry is saved to a **Google Sheet** automatically, so you can follow up by hand.

```
index.html            page content
index.css             design (Manrope throughout, beige monochrome palette)
script.js             CONFIG block at the top: prices, packages, photos, sheet URL
assets/img/           photos
google-sheet/Code.gs  script that writes enquiries into the Google Sheet
```

## 1. Connect the Google Sheet (about 5 minutes)

1. Use the "Tanya Srivastava · Booking Enquiries" sheet (its ID is already in `Code.gs`), or create a new one and set `SPREADSHEET_ID` to its ID.
2. Go to **Extensions → Apps Script**. Delete what's there and paste in `google-sheet/Code.gs`.
   - If you want an email for every enquiry, put your address in `NOTIFY_EMAIL`.
3. Click **Deploy → New deployment**. Choose the type **Web app**, then set:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
   Click **Deploy**, allow the permissions, and copy the **Web app URL** (it ends in `/exec`).
4. In `script.js`, paste the URL into `sheetEndpoint: "..."`.
5. Send a test enquiry from the website. An **Enquiries** tab appears with this row:

| Received | Ref | Name | Phone | Prefers | Event date | Ready by | Occasion | Package | People | Location | Address | Add-ons | Estimate | Notes | WhatsApp | **Status** | **Follow-up on** | **Quoted ₹** | **Remarks** |

The last four columns are for your follow-ups. **Status** is a colour-coded dropdown
(New → Contacted → Quote sent → Advance paid → Completed / Not interested).
A **Follow-up on** date turns red once it's due. The **WhatsApp** cell is a link that
opens a chat with the client and a greeting already written.

> If you edit `Code.gs` later, go to **Deploy → Manage deployments → Edit → Version: New version**.
> The URL stays the same.

Until the URL is set, the form still works: the client gets a WhatsApp message with
all their details already filled in, and a copy is kept in their browser.

## 2. Make it yours

Everything is in the `CONFIG` block at the top of `script.js`:

- **packages**: name, price, unit, what's included. The prices are starting points, so set your own.
- **locations**: travel fee for each area (`null` means "quoted").
- **addons**, **extraGuestRate**, **earlyStart** fee.
- **bookedDates**: dates you're already busy. The form warns the client but still takes the enquiry.
- **gallery**: put photos in `assets/img/` and add one line per photo (`src`, `title`, `look`, `alt`). The grid fits any number of photos.
- **leadPopup**: the quick-enquiry pop-up (name, phone, location). It appears once, `delaySeconds` after the page opens. If the visitor closes it, it stays hidden for `snoozeDays`. Set `enabled: false` to turn it off. Pop-up leads go into the same sheet with the package "Quick enquiry (pop-up)" and a ref starting `LD-`.
- **instagram**: profile link, shown under the gallery and in the footer.

A package can be pre-selected from a link, e.g. `yoursite.com/?package=bridal-luxe`. This is handy for Instagram bio links.

## 3. Publish

Any static host works: GitHub Pages (Settings → Pages → deploy from branch), Netlify or Vercel.
To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.
