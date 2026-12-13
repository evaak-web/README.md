# Zodiac Moods

Zodiac Moods is a mobile-friendly sticker gallery for the twelve zodiac signs. Each sign has a base sticker and three moods: cheerful, annoyed, and in love.

## Project status

The first browser version is being built. The app interface is in place; the approved sticker PNG files still need to be added to this repository before downloads can work.

## Sticker file layout

Add four transparent PNG files per sign using this structure:

```text
assets/
  aries/base.png
  aries/happy.png
  aries/annoyed.png
  aries/in-love.png
```

Use the matching sign folder for each of the twelve signs. The app checks for these files and enables single-sticker and ZIP downloads when they are available.

## Run locally

Open `index.html` in a browser, or serve the repository with a static web server. For GitHub Pages, publish the `main` branch from the repository root.

## Next steps

1. Add the approved sticker images.
2. Preview the complete app on phone and desktop.
3. Publish the web version with GitHub Pages.
4. Consider packaging it for Google Play after the web version is approved.
