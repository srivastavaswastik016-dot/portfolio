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

## 1. Where enquiries go

Every booking and every pop-up lead is sent to the Google Form **Tanya Booking**.
The form saves each one as a row in the **Enquiries** tab of the
"Tanya Srivastava · Booking Enquiries" spreadsheet:

| Timestamp | Name | Phone | Location | Event Date | Booking Details | **Status** | **Follow-up on** | **Remarks** |

- **Booking Details** holds the reference number, package, occasion, people, ready-by time, add-ons, estimate and notes.
- Pop-up leads have a reference starting `LD-` and the package "Quick enquiry (pop-up)".
- **Status** is a dropdown. A new row is yellow until you set it. A **Follow-up on** date turns red once it's due.

The form's address and field IDs are in `googleForm` at the top of `script.js`. If you
edit the form's questions, keep the five questions; renaming them is fine, deleting one changes its ID.

`google-sheet/Code.gs` is an alternative (an Apps Script web app) and is not needed.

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
