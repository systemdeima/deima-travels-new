# Deima Travels: new website

A new customer site for Deima Travels, separate from the original at `sahantrident/deima-travels`.

- **Start page:** visitors choose "I'm flying out" (Sri Lankans travelling abroad) or "I'm visiting Sri Lanka" (inbound visitors).
- **Going abroad:** missions for a holiday, flight, visa, pilgrimage, study or a surprise; ready-made trips; custom quote; globe; Airline Studio; Bingo app.
- **Visiting Sri Lanka:** route builder on the island map, ready-made tours, hotels and driver, second-country add-ons, events, a page for travel agents, and the signature Cultural Triangle itinerary.
- **Languages:** English, Japanese and Korean. Each language has its own colour theme.
- **Quotes:** every enquiry goes through `quote.js` to the same Power Automate flow and uses the same JSON schema (`quote-schema.json`, see `POWER-AUTOMATE.md`).

It is a static site with no build step, so GitHub Pages serves it as is. Photos load from Unsplash. Location videos, the logo and fonts are included in the repo (fonts under the SIL Open Font License).
