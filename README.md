# Què sopem avui?

App to plan your evening meals and build a shopping list by supermarket (Consum, Mercadona, Ametller).

## How to run

```bash
npm install
npm run dev
```

Open `http://localhost:5173/que-sopem-avui/`

## How to build

```bash
npm run build
```

Output goes to `dist/`.

## Deploy to GitHub Pages

The workflow `.github/workflows/deploy.yml` runs the build and deploys on push to `main`. Enable **Pages** in the repo: **Settings → Pages → Source: GitHub Actions**. The URL will be `https://<username>.github.io/que-sopem-avui/`.
