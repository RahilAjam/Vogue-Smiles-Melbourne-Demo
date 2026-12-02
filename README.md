# Vogue Smiles Melbourne — Demo Website

A mobile-first static demo website for Vogue Smiles Melbourne (Dr Zenaidy Castro), built from the clinic template. No frameworks, no build step, no external JS libraries.

## Sources checked 2 December 2026

| Detail | Source |
|---|---|
| Practice name and both listed locations | [Vogue Smiles contact page](https://voguesmilesmelbourne.com.au/contact-us/) |
| Principal dentist as identified by the practice | [Dr Castro’s profile](https://www.drzenaidycastro.com.au/dr-zenaidy-castro/) |
| Art and photography background | [Practice biography](https://voguesmilesmelbourne.com.au/emerging-artist-dr-zenaidy-castro/) |
| Phone, SMS and online booking | [Practice booking page](https://www.drzenaidycastro.com.au/make-an-online-booking/) |
| Public practice email | [Practice biography](https://voguesmilesmelbourne.com.au/emerging-artist-dr-zenaidy-castro/) |

The practice’s contact page lists Level 17, 190 Queen Street in Melbourne CBD and 97 Browns Road in Noble Park North. Dr Castro’s website also lists 1 Elizabeth Street for Melbourne CBD and publishes conflicting opening schedules. The demo labels the contact-page address with a reminder to confirm it before visiting. Confirm the current CBD address and both clinics’ hours with the practice before launch.

The practice identifies Dr Castro as its principal dentist. Current professional registration has not been independently verified. Confirm it through the [Ahpra Register of Practitioners](https://www.ahpra.gov.au/Registration/Registers-of-Practitioners.aspx) before launch.

Booking links lead to the practice’s published booking page. Call, SMS and email links use public practice details. The demo collects no personal details. Once the practice approves the site, replace the footer credit’s marked phone number and use practice-approved photography if available.

## Run locally

From this folder, start a static server:

```sh
python3 -m http.server 8768 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8768/). The site requires no dependency installation or build step.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Static page shell |
| `data.js` | Practice details, treatment descriptions, links and page copy |
| `style.css` | Layout, typography and colour variables |
| `script.js` | Page rendering and navigation |
| `images/` | Local stock photos, illustrations and branding assets |

## Stock media

- [Dental visit photo](https://www.pexels.com/photo/a-woman-on-a-dental-chair-7803063/)
- [Empty treatment room photo](https://www.pexels.com/photo/a-dental-chair-in-a-clinic-4269265/)
- [Dental clinic footage by Tima Miroshnichenko](https://www.pexels.com/video/a-view-of-dental-clinic-5356842/)
- [Pexels License](https://www.pexels.com/license/)

The photos and video are illustrative and show stock models and premises. The muted video loads and starts when it comes into view. Visitors with reduced motion can start it manually.

## Footer

The footer draws its demo credit and illustration note from `data.js`.
