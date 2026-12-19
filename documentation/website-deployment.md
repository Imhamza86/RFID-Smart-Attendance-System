# Project Website — Dashboard Deployment and QA

> **Frontend source:** `web/`  
> **Build output:** `web/dist/`  
> **Hosting:** GitHub Pages via GitHub Actions  
> **Deployment status:** Workflow configured; Pages settings and a successful live deployment must still be confirmed by the repository owner.

## Product scope

The published website is the Attendly dashboard for the RFID Smart Attendance System. It contains Overview, Live Attendance, Students, Reports, Devices and Settings screens. The former engineering project overview remains in `docs/` as supporting source material; the Pages workflow now publishes the React dashboard build.

## Technology

- React and TypeScript
- Vite build tooling
- Lucide icons
- Custom responsive CSS design system
- GitHub Actions and GitHub Pages

## Local development

```bash
cd web
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Vite is configured with the repository base path `/RFID-Smart-Attendance-System/` for project Pages hosting.

## Enable GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Open **Actions → Deploy project website**.
4. Run the workflow on `main` if a push has not already started it.
5. Confirm the build and deploy jobs both complete successfully.
6. Open the URL shown in the `github-pages` deployment environment and check the dashboard.

Expected URL: `https://imhamza86.github.io/RFID-Smart-Attendance-System/`. Treat it as unpublished until the workflow succeeds and the page has been opened and checked.

## Current frontend behavior

- Sidebar navigation switches between six dashboard views.
- Search filters the student list and visible attendance events.
- Student creation updates only local React state for the current page session.
- Attendance event tabs filter the preview table.
- Chart period selectors and report controls update the presentation.
- Notification menu, profile menu, device preview toggle, modal, toasts and responsive mobile navigation are interactive.
- Reduced-motion preferences are respected.

## Data truth and security

The dashboard currently uses illustrative sample records and chart values. No live student data or attendance events are loaded. Device status is explicitly marked unverified. The frontend contains no backend credentials, API shared secret, spreadsheet ID or live deployment URL. A public browser application must never receive the device's shared secret.

The existing Apps Script backend smoke test (5/5 scenarios) is a separate verification result. It does not prove this dashboard is connected to the backend or that physical RFID hardware is online.

## QA checklist

- [ ] GitHub Pages workflow succeeds.
- [ ] Published URL loads over HTTPS.
- [ ] Desktop, tablet and mobile layouts checked.
- [ ] Navigation, filters, modal, notifications and toast interactions checked.
- [ ] Keyboard focus and reduced-motion behavior checked.
- [ ] No horizontal overflow or console errors.
- [ ] Live data integration is not claimed until implemented and tested.
