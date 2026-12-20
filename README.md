# Gradient Vault

[Browse Gradient Vault](https://gradientvault.github.io/) · [Create a gradient](https://gradientvault.github.io/create/)

Gradient Vault is a free collection of 1,006 CSS gradients for websites, interfaces, and artwork. The catalog includes linear and radial blends, from deep blue and violet to soft peach, coral, mint, and warm amber. Search by name or HEX code and filter by gradient type or color mood to find a starting point for a hero background, card, or illustration.

## What you can do

- **Browse and compare.** Explore linear and radial gradients and follow color-matched suggestions on each gradient page.
- **Copy CSS or download PNG.** Each gradient has its own shareable page with a copyable CSS declaration and PNG exports for phones, desktop, 4K and square backgrounds.
- **Make it yours.** Open any gradient in the editor, adjust its angle, add up to eight colors, move the color stops, or reverse the blend.
- **Start with a photo.** Extract two to eight colors from a local JPG, PNG, or WebP image in the browser.
- **Preview and export.** Try the blend on a button, card, or phone. Download SVG or copy a Tailwind class.
- **Save favorites.** Like gradients and find them again in the catalog. Shared counts use Firebase Realtime Database when configured.

## Run locally

```sh
npm ci
npm run dev -- --background
```

`npm run build` generates the static site in `dist/`. GitHub Actions builds and deploys it to GitHub Pages. See [Firebase setup](FIREBASE.md) for shared likes and [.env.example](.env.example) for the public build variables.
