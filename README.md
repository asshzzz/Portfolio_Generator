# Portify

Turn a PDF resume into a responsive static portfolio with Portify. The app extracts resume details with the Gemini API and reports extraction failures instead of substituting local parsing.

## Requirements

- Node.js 20.19 or newer within the 20.x line, or Node.js 22.12 or newer
- npm
- Optional: a Gemini API key for richer resume extraction

## Setup

```sh
npm install
npm install --prefix backend
npm install --prefix frontend
```

In PowerShell, create the backend environment file with `Copy-Item backend\.env.example backend\.env`.

## Configuration

- `backend/.env`: `GEMINI_API_KEY` is required for resume uploads. `PORT` defaults to `5000`, and `CLIENT_URL` defaults to `http://localhost:5173`.
- `frontend/.env`: `VITE_API_URL` is an optional API base URL. Leave it empty for local development; Vite proxies `/api` and `/generated` to the backend.

The frontend is served at `http://localhost:5173` and the API at `http://localhost:5000`.

Run both apps:

```sh
npm run dev
```

Build, lint, or test the app:

```sh
npm run build
npm run lint
npm test
```

## Stack and flow

- React and Vite provide the upload interface and portfolio preview.
- Express accepts PDF files up to 5 MB; `pdf-parse` extracts their text.
- Gemini 3.5 Flash-Lite structures resume facts as JSON and is instructed not to invent information. If it returns a temporary 503, Portify retries with Gemini 4 Hydrogen. If Gemini is unavailable, the upload returns an actionable error instead of using local extraction.
- The profile builder removes empty values, and EJS renders a standalone HTML portfolio with its stylesheet inlined.
- Generated HTML and profile JSON are stored under `backend/generated/<id>/`. Temporary uploaded PDFs are removed after processing.

## API

- `POST /api/resume/upload` — multipart form upload using the `resume` field; returns portfolio ID, profile, preview URL, and download URL.
- `GET /api/portfolio/:id` — returns the extracted profile.
- `GET /api/portfolio/:id/download` — downloads the generated standalone HTML.
- `/generated/:id/` — serves the generated portfolio.

## Sample resume and screenshots

`sample-data/sample-resume.pdf` is synthetic test data and contains no real personal information. Screenshots can be saved to `screenshots/` as `upload-page.png`, `generated-portfolio-desktop.png`, and `generated-portfolio-mobile.png`.
