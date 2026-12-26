# Flick's website

The page for [Flick](https://github.com/SrihariPHS/Flick), at [flick.inkwork.studio](https://flick.inkwork.studio).

```bash
npm install
npm run dev        # work on it
npm run build      # check types and build into dist/
npm run preview    # look at the build
```

- `src/App.tsx` is the page, top to bottom, and `src/styles.css` is how it looks.
- `src/scene/` is the picture behind it. `rays.ts` has the shapes the forty rays make, `Scene.tsx` moves them and the big pointer as you
  scroll, and `stage.ts` draws them and the glass. A section names its shape with `data-act` and marks where the pointer rests with `data-hand`.
- `src/flick/` is the practice computer and the working pill, at the app's own sizes. `brain.ts` understands a few requests by itself
  and sends nothing anywhere.
- The look is flat colour and clear glass: no shadows, highlights or white film on anything.
- `public/mac.txt` and `public/windows.txt` are what the install lines run. Both follow Flick's main branch, whose `latest.txt` names the newest release.
- `npm run check` uses the built page the way a visitor would (serve it first with `npx vite preview --port 4319`). `node scripts/share.mjs` retakes the picture shown when the link is shared.
- The built page is on the `gh-pages` branch.

## Borrowed, with thanks

- Menu, press button and drawn ticks: [EasyUI](https://github.com/Surajmaurya1/easyui), MIT, © 2026 Suraj Maurya.
- Scrolling, moving words, tabs, questions, copy button, arrow link, dock, tooltips, message bubbles and switch: [beUI](https://beui.dev).
- Lettering: [Onest](https://github.com/googlefonts/onest), SIL Open Font License.
