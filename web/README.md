# RFID project dashboard

React + TypeScript + Vite presentation dashboard for the hardware repository.

**Live dashboard:** [GitHub Pages](https://imhamza86.github.io/RFID-Smart-Attendance-System/)  
**Staff application:** [Attendly-Web on Vercel](https://attendly-web-imhamza86.vercel.app)  
**Staff app source and backend:** [Imhamza86/Attendly-Web](https://github.com/Imhamza86/Attendly-Web)

This dashboard and the staff application are separate websites with separate source repositories and deployments. The GitHub Pages site is a project presentation/preview, not the attendance management workspace.

## Run locally

```bash
cd web
npm install
npm run dev
```

Create a production build with `npm run build`. The GitHub Pages workflow publishes the generated `dist/` directory using the repository base path.

## Routes and screens

The dashboard includes Overview, Live Attendance, Students, Team, Reports, Devices and Settings views, with responsive navigation, search, local preview editing, event filters, report period controls, device preview controls, notifications, toasts and modal interactions.

## Data and security boundary

All attendance numbers, people, event rows, charts and device states are illustrative UI preview data. They are not fetched from Google Sheets, Apps Script or Supabase. Student/team edits are local preview state only.

Do not put device bearer credentials, Wi-Fi credentials, service-role keys, Edge Function secrets, spreadsheet IDs or private student records in this public frontend. Do not describe the dashboard as live attendance until an authenticated data flow has been implemented and tested. Current device integration belongs to the firmware in `../firmware/` and the API in [Attendly-Web](https://github.com/Imhamza86/Attendly-Web).
