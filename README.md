# LORGEN — Release Letter Generator

Password-protected React app for generating TRU Funding LLC release letters. Fill in carrier, debtor/broker, and load details — each load produces its own PDF and/or DOCX file.

## Features

- Password-protected access (session-based)
- Shared carrier & broker fields with multiple load numbers
- One release letter per load (PDF, DOCX, or both)
- DOCX output uses your existing Word template with letterhead
- Static site — deploys to GitHub Pages

## Local development

```bash
npm install
cp .env.example .env   # set VITE_APP_PASSWORD
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

The build step automatically prepares `public/template.docx` from `RELEASE LETTER - Load#.docx`.

## Deploy to GitHub Pages

1. Push this repo to GitHub
2. In **Settings → Pages**, set source to **GitHub Actions**
3. In **Settings → Secrets → Actions**, add `VITE_APP_PASSWORD` with your desired password
4. Push to `main` — the workflow builds and deploys automatically

> **Note:** The password is embedded in the client bundle at build time. This is suitable for basic access control on an internal tool, not high-security authentication.

## Letter fields

| Field | Description |
|-------|-------------|
| Load# | Load ID (unique per letter) |
| Carrier name | Company that generated the load |
| Carrier state | Two-letter state (e.g. AZ) |
| Carrier MC# | Motor carrier number |
| Debtor name | Broker/debtor authorized to pay |
| Broker state | Two-letter state (e.g. GA) |
| Broker MC# | Broker motor carrier number |

## Source templates

- `Blank LOR.docx` — blank template
- `RELEASE LETTER - Load#.docx` — sample filled letter (used to build the docxtemplater template)
