# FileSure Company Search

A responsive, browser-based company directory search built for the FileSure AI Builder Intern take-home assignment.

## Features

- Search registered company names, previous names and CIN/LLPIN/company numbers.
- Typo-tolerant matching using token similarity and Levenshtein distance.
- State and status filters.
- Company cards show available distinguishing details (registration number, state, type, incorporation date, address and previous name).
- Helpful empty states and clear/reset controls.
- Responsive layout for desktop and mobile.
- Loads `companies.csv` automatically and supports manual CSV upload.

## Run locally

1. Download the official CSV from https://careers.filesure.in/public/data/companies.csv
2. Put the file in this project folder and name it exactly `companies.csv`.
3. Open a terminal in this folder and run a local server, for example:
   - `python -m http.server 8000`
4. Visit http://localhost:8000

Do not rely on opening `index.html` directly with `file://`; browsers commonly block local CSV fetches.

If you do not want to add the CSV file to the repository, start the page and use **Upload company CSV** in the page.

## Publish with GitHub Pages

1. Create a public GitHub repository.
2. Upload `index.html`, `styles.css`, `app.js`, `README.md` and the official `companies.csv`.
3. Open repository **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Wait for the published URL and test it in a private/incognito browser window.

You can also import the repository into Vercel or Netlify.

## Important dataset check before submission

The CSV was not bundled in this starter project. Download the official file and inspect its header row. The application maps common column names in `FIELD_ALIASES` in `app.js`. If the supplied CSV uses different header names, add the exact header spelling to the relevant alias list. Confirm all six hundred records load and verify the visible fields against the actual dataset.

## Manual test checklist

- Search an exact registered name.
- Search part of a registered name.
- Introduce one or two spelling mistakes.
- Search an old/previous name.
- Search a CIN/LLPIN/company number.
- Combine search with state and status filters.
- Try a nonsense query and confirm the empty-state guidance.
- Try a very long query.
- Clear the search and filters.
- Test at desktop and mobile widths.
- Open the live link while signed out.

## Architecture

`companies.csv` → CSV parser → normalized company records → fuzzy scoring → filters → ranked result cards.

The search runs in the browser. The dataset is fictional and is used only for this assignment.
