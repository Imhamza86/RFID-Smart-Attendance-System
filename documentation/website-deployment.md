# Project Website — Deployment and QA

> **Website source:** `docs/`  
> **Hosting target:** GitHub Pages  
> **Deployment status:** Source and workflow prepared; Pages settings and live deployment not yet verified

## 1. Website purpose

The site is a public-facing project overview for the RFID Smart Attendance Management System. It explains the architecture, attendance rules, verified backend smoke-test results, current development status and links to the repository evidence.

It is an informational static site. It does not connect to the attendance spreadsheet, expose student records, authenticate devices or operate the RFID hardware.

## 2. Source files

| File | Responsibility |
|---|---|
| `docs/index.html` | Semantic page structure and project content |
| `docs/styles.css` | Visual system, responsive layout, component states and reduced-motion handling |
| `docs/script.js` | Accessible mobile navigation and dynamic copyright year |
| `.github/workflows/pages.yml` | GitHub Actions workflow to publish the `docs/` directory |

The site uses plain HTML, CSS and JavaScript. No package manager, build step, external JavaScript library or API credential is required. Google Fonts are progressive enhancement; system font fallbacks are defined.

## 3. Creative and interaction direction

The visual language uses an engineering editorial approach:
- warm neutral canvas and deep ink sections;
- restrained teal for system/action emphasis;
- signal orange for highlights;
- compact monospaced labels for technical metadata;
- a CSS-built signal diagram instead of a stock technology photograph;
- clear evidence and status sections rather than invented metrics or testimonials.

The mobile navigation is a real interaction with expanded-state semantics, Escape-key close behavior and focus return. All external repository links open separately with safe `rel` attributes.

## 4. Content truth and integration boundaries

The site accurately distinguishes:
- Apps Script core smoke test: five assertions passed;
- web-app deployment: pending;
- external HTTPS endpoint verification: pending;
- firmware and physical hardware integration: pending.

The website is not an attendance dashboard. No student data, raw RFID UID, API key, spreadsheet identifier or deployment URL is embedded in the public site.

## 5. Enable GitHub Pages

A deployment workflow is committed at `.github/workflows/pages.yml`. To enable publishing:

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and select **Deploy project website**.
5. Choose **Run workflow** on the `main` branch if the automatic push workflow has not already started.
6. Wait for the deployment job to complete successfully.
7. Open the published URL shown in the workflow's `github-pages` environment.

The expected project-site URL for this repository is `https://imhamza86.github.io/RFID-Smart-Attendance-System/`, but it must not be treated as live until GitHub reports a successful deployment and the page is opened and checked.

## 6. QA checklist

Before calling the website published and verified, check:

- [ ] GitHub Pages deployment workflow completes successfully.
- [ ] Published site loads over HTTPS.
- [ ] Desktop layout at approximately 1440 × 900.
- [ ] Tablet layout at approximately 768 × 1024.
- [ ] Mobile layout at approximately 390 × 844.
- [ ] Navigation opens, closes after selection and closes with Escape.
- [ ] Keyboard focus is visible and the skip link works.
- [ ] All repository/document links resolve.
- [ ] No horizontal overflow or clipped content.
- [ ] Project status and test claims match the latest repository records.
- [ ] Reduced-motion preference is respected.
- [ ] Browser console and network panel show no unexpected errors.

These are pending checks until actually performed against the published site.

## 7. Updating the site

Edit the relevant source file under `docs/`, review the content for factual accuracy, and commit to `main`. Once Pages is enabled, changes under `docs/` trigger the deployment workflow automatically.

Do not add private API configuration, real student information, attendance exports or device secrets to the website.
