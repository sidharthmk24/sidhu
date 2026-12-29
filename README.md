# Creative developer portfolio

A Next.js and Tailwind portfolio using the approved Premotio layout and motion. The homepage showcases six fictional concept projects with original sample artwork. The project index and case studies are Next.js pages.

## Run locally

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` to generate a static build in `out/`. Serve it at the root of an HTTP host that supports extensionless routes.

## Replace the placeholders

- Edit `content/portfolio.json` to update the case studies, contact address, and name shown on case-study pages.
- The homepage keeps the original motion engine in `public/_nuxt/`. For changes to the homepage headlines, navigation, or email link, update the matching server fragments in `content/pages/home/` and runtime strings in `public/_nuxt/auDzjcX3.js`, `DvlB7Sp6.js`, or `DQvQlzAP.js`.
- Replace the numbered artwork in `public/pictures/` and previews in `public/devices/`, `public/customization/`, and `public/library/`. Keep the existing image sizes and filenames to preserve the animation framing.
- The Code studies artwork lives in `public/coding/1.webp` through `9.webp`. The distortion sequence blends these images into the wall. Use the same filenames and portrait dimensions when swapping the covers.
- Replace `public/portfolio/name.png` and `name-light.png` for the light and dark wordmarks. The profile name and email used across the project are placeholders.

## Sample artwork

The built-in ImageGen tool produced two contact sheets. The first showed nine editorial covers for the project posters, including a task lamp, blue wayfinding sculpture, speaker, grid, architectural panels, plant specimen, running shoe, paper stack, and cursor. The second showed four mock interfaces for the animated device screens, including a project tracker, design library, editorial case study, and sample dashboard. They were cropped to the dimensions of the original textures.

# sidhu
