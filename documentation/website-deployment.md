# Project Website — Dashboard Deployment and QA

> **Frontend source:** `web/`  
> **Build output:** `web/dist/`  
> **Hosting:** GitHub Pages via GitHub Actions  
> **Latest deployment workflow:** [run #6](https://github.com/Imhamza86/RFID-Smart-Attendance-System/actions/runs/50664572536) completed successfully  
> **Expected URL:** [https://imhamza86.github.io/RFID-Smart-Attendance-System/](https://imhamza86.github.io/RFID-Smart-Attendance-System/)

## Product boundary

This is the hardware project's presentation dashboard, not the staff application or live attendance backend.

- **Hardware project dashboard:** this repository, hosted on GitHub Pages.
- **Staff application and backend:** [Attendly-Web](https://github.com/Imhamza86/Attendly-Web), deployed to [Vercel](https://attendly-web-imhamza86.vercel.app).
- **Device API:** Attendly-Web Supabase `attendance-scan` Edge Function.
- **Legacy Apps Script/Sheets:** retained as a prototype; not connected to this dashboard or current firmware.

## Deployment evidence

The latest recorded GitHub Actions workflow run completed the following steps successfully:
- install dashboard dependencies;
- TypeScript and Vite production build;
- configure GitHub Pages;
- upload the build artifact;
- deploy to the GitHub Pages environment.

This verifies the workflow, not the browser-rendered experience. The page still requires clean-browser visual and responsive QA.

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

Vite uses the repository base path `/RFID-Smart-Attendance-System/` for project Pages hosting.

## Current frontend behavior and data truth

- Sidebar navigation switches between Overview, Live Attendance, Students, Team, Reports, Devices and Settings.
- Search filters local preview student rows and attendance events.
- Student and team edits are local browser state only.
- Chart periods, event tabs, notifications, menus, modals, preview toggles and mobile navigation are interactive.
- Metrics, student rows, events and device status are illustrative preview data.
- The dashboard does not query Supabase or Google Sheets and does not contain device credentials.

Do not use this dashboard to enter real student information or imply its preview rows are live records.

## QA checklist

- [ ] Open the deployed URL in a clean browser.
- [ ] Confirm the site loads over HTTPS and assets resolve under the repository base path.
- [ ] Check desktop, tablet and mobile layouts.
- [ ] Check navigation, filters, modal, team editor, notification/profile menus and toast interactions.
- [ ] Check keyboard focus, screen-reader labels and reduced-motion behavior.
- [ ] Check there is no horizontal overflow or console error.
- [ ] Confirm all preview data remains visibly labelled as illustrative.
- [ ] Do not claim live attendance integration until a real backend flow has been implemented and tested.
