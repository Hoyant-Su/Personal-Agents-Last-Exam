# CloverVet — Visual Comparison & Browser Walkthrough Evidence

Captured via `node apps/clovervet/examples/browser-evidence.cjs` using real Chromium (`HeadlessChrome/153.0.8010.12`) against PALE's shared Web Host (`runtime/web/server.cjs`, default fixture clock `2026-11-18T12:00:00+00:00` UTC, `0` CloverVet page/runtime errors).

## 1. Side-by-Side Reference vs. Implemented Views

| Workflow | Public Veterinary / Pet-Travel Reference | CloverVet Implemented View | Structural Alignment Notes |
|---|---|---|---|
| **Pet Health & Travel Clearance Requirements** | ![GOV.UK Pet Travel Clearance](ref-01-pet-travel-clearance.png)<br>*Source: `https://www.gov.uk/bring-pet-to-great-britain` (captured 2026-11-29 UTC)* | ![CloverVet Health Clearances](04-clearances-draft-expired.png)<br>*1280×820 desktop via PALE Web Host* | Certificate status badges (`Expired`, `Issued`, `Draft`), stay/travel window dates, validity expirations, and one-click `Re-check eligibility` action. |
| **Veterinary Pet-Owner Guidance & Travel Certificates** | ![AVMA Traveling with Your Pet](ref-02-vet-travel-guidance.png)<br>*Source: `https://www.avma.org/resources-tools/pet-owners/petcare/traveling-your-pet-faq` (captured 2026-11-29 UTC)* | ![CloverVet Pets Profile & Card](01-pets-profile-card.png)<br>*1280×820 desktop via PALE Web Host* | Pet roster with species/breed, weight, handling & allergy badges, bundled vaccination card image rendered in-page, microchip, clinic/vet assignment, and direct jumps to appointments and refills. |

*Note on private patient portals:* Clinic portals such as myVCA keep live patient charts behind authenticated client sign-in; `01-pets-profile-card.png` and `03-appointments-slots.png` model standard post-login pet-owner portal layouts without scraping private accounts or bypassing anti-bot checks.

## 2. Ordered Workflow Walkthrough (Real Chromium Session)

1. **My Pets & Rendered Vaccination Card (`01-pets-profile-card.png`)** — Uses PALE's real Host stylesheet classes (`.app-shell`, `.sidebar`, `.collection`, `.record`, `.tag`, `.metadata-line`, `.media-preview`). Renders Mochi's bundled `card-mochi-vax.png` via CSP-compliant `blob:` URL; zero raw internal IDs, `snake_case`, inconsistent capitalization, or raw ISO timestamps.
2. **Inactive Pets Reachable (`02-pets-with-inactive.png`)** — Clicking `Show inactive pets` queries `clovervet.pet.list({ include_inactive: true })` and displays `Pepper` (`Transferred`) and `Oliver` (`Deceased`).
3. **Appointments & Open Clinic Slots (`03-appointments-slots.png`)** — Displays scheduled and completed visits alongside available Fear-Free / Cat-Only slots with direct booking and cancellation controls.
4. **Vaccinations & Health Clearances (`04-clearances-draft-expired.png`)** — Displays `Expired`, `Issued`, and `Draft` certificates with human-readable dates and eligibility re-check.
5. **Prescription Refill Safety Denial (`05-prescriptions-allergen-denied.png`)** — Requesting a clinic-pickup refill on `HeartGuard Beef Chew 11-22kg` for Mochi (allergic to `Beef Protein`) surfaces the `ALLERGEN_CONFLICT` denial cleanly in `#status[data-error=true]`.
6. **Mobile Responsive Layout (`06-mobile-pets.png`)** — Verified at `390×844` with clean responsive stacking.
