# Ghazi Medical Centre — website prototype

A prototype website for Ghazi Medical Centre. It is a static site (HTML, CSS and plain JavaScript) with no build step.

**Live demo:** https://mehhdiii.github.io/medical-center-site/

> This is a prototype. Details shown with a yellow dashed highlight are placeholders. Booking requests open WhatsApp with a pre-filled message to the clinic (+92 300 0616809). The contact form is a demo and sends nothing.

## Contents
- Services: general physician, gynaecology consultation, pregnancy check-up, ultrasound, cardiologist (on call), psychologist, physiotherapy and HydraFacial
- Doctor profile: Dr. Ruqiya Abbas, Senior Gynaecologist & General Physician
- A 3-step booking flow (service → date and time → details) with a choice of WhatsApp, SMS or phone-call confirmation
- FAQ, contact details, clinic hours and a contact form
- Mobile-first layout and a sticky booking button on mobile

## Still needed from the clinic
- hours for ultrasound, HydraFacial and how to reach the on-call cardiologist
- Dr. Abbas's photo and any further qualifications (e.g. FCPS)
- Names of the cardiologist, psychologist and physiotherapist (if they should be listed)
- Confirmation of the services list; prices if they should be shown

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000

## Customize
- Services: the `SERVICES` array in `app.js`
- Colors: the CSS variables at the top of `styles.css`
- Text and placeholders: `index.html` (search for `class="ph"`)
