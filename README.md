# Beckhoff ID Blog

Beckhoff ID Blog adalah blog teknis berbahasa Indonesia dari Beckhoff Automation Indonesia. Blog ini menyediakan bacaan pendamping untuk membantu pembaca mempelajari TwinCAT dan penggunaan produk Beckhoff dalam otomasi industri.

[Buka Beckhoff ID Blog](https://beckhoff-id.github.io/learningblog/)

## Isi blog

- **Pembelajaran** — jalur belajar yang mengurutkan tutorial dan artikel berdasarkan topik.
- **Tutorial** — panduan latihan bertahap, mulai dari dasar TwinCAT hingga PLC, HMI, motion, dan konektivitas.
- **Artikel** — bacaan teknis seputar produk Beckhoff dan penerapannya.
- **Cheat Sheet** — artikel pilihan redaksi untuk rujukan cepat.

Materi yang tersedia saat ini merupakan contoh dan masih memerlukan tinjauan teknis.

## Content and publishing

The public `main` branch contains the Astro source. Editors keep Markdown, product definitions, and learning paths in the private `learningblog-cms` repository. Images and approved standalone tools come from `learningblog-asset`.

Post metadata uses `category` for product tags and `section` for one or more listing section IDs. The private CMS maintains section definitions and the manual ordering of the latest lists in `published/data/listing.json`.

The build reads approved posts from `published/<year>/<id>.md` on the private CMS `main` branch. Each file's `format` selects the collection and its `authorId` selects a profile in `published/data/authors.json`. The draft branch is separate from the publisher's inputs.

For local UI development, run `node scripts/stage-content.mjs <cms-checkout> <asset-checkout>` in a fresh UI checkout, then run `npm ci` and `npm run dev`. Staged content is ignored by Git. The staging command refuses to overwrite existing materializations.

The desktop CMS can build a reviewed CMS commit on a publisher's Windows workstation. It uploads the generated static site to `pages-output`, then updates the artifact revision on `main`. GitHub Actions deploys that exact revision to Pages. Only the deployable output enters the output branch.

## Dokumentasi dan dukungan

- [Beckhoff Information System — dokumentasi resmi](https://infosys.beckhoff.com/)
- [Dukungan teknis Beckhoff Indonesia](mailto:support@beckhoff.co.id)
