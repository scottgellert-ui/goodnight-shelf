# Goodnight Shelf

Personalised, illustrated 10-page bedtime stories. Add one to five children and up to five things, pick a theme, and get a book with soft music that is saved to a shelf.

## Running it

It is a plain web app with no build step. Open `index.html`, or serve the folder with any static web server.

## Good to know

- New stories and unusual drawings are written by Claude, and that part only works inside Claude. Opened anywhere else, the app uses its own built-in stories.
- Outside Claude, books are kept in that browser only.

## Files

| File | What it does |
| --- | --- |
| `app.js` | Menus, bookshelf, reading, saving |
| `writer.js` | Asks Claude for stories and drawings |
| `plots.js`, `stories.js`, `mixer.js` | Built-in stories |
| `scene.js`, `homes.js`, `themes.js` | Places, bedrooms and themes |
| `kids.js`, `cast.js`, `beasts.js`, `monsters.js`, `props.js`, `more.js`, `build.js` | Characters and objects |
| `paint.js` | Ink and watercolour drawing |
| `music.js` | Music |
| `art/` | Cover and theme pictures |
