# Nova Medical Center — website prototype

A prototype website for a medical center. It is a static site (HTML, CSS and plain JavaScript) with no build step.

**Live demo:** https://mehhdiii.github.io/medical-center-site/

> The clinic, its doctors, prices and reviews are fictional sample data. The booking and contact forms run only in the browser and send nothing.

## Features
- Services overview, with a "Book" link on each service
- Doctor profiles you can filter by department
- A 4-step booking flow (service → doctor → date and time → details), with in-person or video visits and a choice of reminder channel
- Insurance list and self-pay price table
- Patient testimonials, FAQ, contact details, opening hours and a contact form
- Mobile-first layout, a sticky booking button on mobile, and accessible markup

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000

## Customize
- Services and doctors: the `SERVICES` and `DOCTORS` arrays at the top of `app.js`
- Colors: the CSS variables at the top of `styles.css`
- Text, prices, hours and address: `index.html`

## Going to production
- Connect booking to a real scheduler, such as Cal.com or Calendly, or to the clinic's own system
- Connect the contact form to a form service, such as Formspree
- Replace the placeholder map with a real map embed
- Store no patient medical data on GitHub Pages. Use a compliant backend (HIPAA, GDPR or local law)
