# Attendly dashboard

React + TypeScript + Vite frontend for the RFID Smart Attendance System.

## Run locally

```bash
cd web
npm install
npm run dev
```

Create a production build with `npm run build`. The GitHub Pages workflow publishes the generated `dist/` directory.

## Routes and screens

The dashboard is a single-page application with six navigation views: Overview, Live Attendance, Students, Reports, Devices and Settings. It includes responsive navigation, search, student creation in local preview state, event filters, report period controls, device preview controls, notifications, toasts and modal interactions.

## Important integration boundary

All attendance numbers, people, event rows, charts and device states are illustrative UI preview data. They are not fetched from Google Sheets or the Apps Script endpoint. Adding a student changes only the current browser session's React state. The dashboard does not contain the API shared secret, spreadsheet ID, deployment URL or private student records.

The backend integration must be added through a secure, deliberate API design. Do not put the device shared secret or Apps Script private configuration in this public frontend. Do not describe the dashboard as live until the authenticated data flow is implemented and tested.
