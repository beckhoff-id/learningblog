# Beckhoff ID Blog

Astro website deployed to https://beckhoff-id.github.io/learningblog/ through GitHub Actions.

## Development

Use Node.js 24, then run `npm ci` and `npm run dev`. Build with `npm run build`.

## Typography

The user-selected blog pairing uses IBM Plex Sans for UI, cards, headings and
controls, and Barlow Semi Condensed for article/tutorial prose. Code remains
monospaced. The user approved this pairing as the maintained design-system
standard and directed its adoption by the Internal Design System Coordinator.
Fonts are self-hosted
from Fontsource packages 5.3.0, Latin subset, in `public/fonts`, with each family's
license included. `public/fonts.css` declares regular, semibold, bold and regular
italic faces with `font-display: swap`; no third-party font request is needed.

## Content

Post content has two collections:

```text
src/content/tutorials/       # Tutorial Markdown
src/content/articles/        # Article Markdown
src/data/learning-paths.json # Ordered references to existing post IDs
```

Current posts are demonstration content requiring technical review before use.
Each post has a globally unique `id`. Keep this ID stable when moving or renaming a file.
The `format` must match its collection (`tutorial` or `article`). A tutorial with
`basic: true` also appears in Langkah dasar.

Cheat Sheet is an admin-curated view of articles, not a separate content collection
or a reader's personal bookmark list. Set `cheatsheet: true` in an article's
frontmatter to include it, or `false` to remove it. The same article remains in
Artikel and uses the same reader and URL. Three sample articles are marked for
local review: `reference`, `ipc-boot`, and `ipc-storage`.

Learning paths contain descriptive metadata and an ordered `steps` array of post
IDs. They may reference both tutorials and articles without duplicating post
content. The build rejects duplicate post IDs and missing learning-path targets.
To change a path's table of contents, edit `src/data/learning-paths.json`.

## Card thumbnails and previews

Product names, colors, and filter order are maintained in `src/data/products.md`.
Edit this Markdown file to add a product or change its `background`, `text`, and
optional `border` colors (six-digit hex). Both search filters and every card or
reader tag use this one registry. Posts continue to reference product names in
their `products` array. XTS and Vision are available even before posts use them;
selecting an unused product shows the normal empty state. The build rejects
duplicate names, malformed colors, and undefined product references. Product
selection remains OR-based; selecting nothing shows all matching posts.

Cards use a 16:9 thumbnail, a 10px title-to-preview gap, an excerpt of the Markdown
body, and product tags below. Publication dates remain metadata for sorting but
are not shown on cards. Excerpts fit up to three rendered lines, including the
inline Selengkapnya link; they are recalculated on resize and font loading rather
than cut at a fixed character count. Learning paths use their description and
outcome for previews, with the role retained below their tags.

Add a thumbnail to post frontmatter (JSON format in the current examples):

```json
"thumbnail": {
  "src": "images/my-thumbnail.webp",
  "alt": "Tampilan konfigurasi proyek latihan"
}
```

Local paths are relative to the site base; absolute HTTPS media URLs also work.
Learning path objects support the same thumbnail fields. Without an assigned
thumbnail, cards use category-based crops of `public/images/thumbnail-samples.png`.
This generated contact sheet is temporary illustrative artwork, not photographs
of identified Beckhoff products, verified engineering screenshots, or benchmark
results. Replace it with reviewed, relevant post imagery before editorial launch.
The sample Markdown bodies were populated from the existing goal, steps, and
result fields so previews no longer depend on the summary field.

These card composition rules are blog-specific overrides, not changes to the
shared design system.

## Deployment

The homepage keeps a compact text intro and shared search. Hero action buttons and the illustrative workshop scene have been removed from the page.

Repository Settings > Pages > Source: GitHub Actions. Pushes to main publish the site.
