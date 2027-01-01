# Flick's website

The page for [Flick](https://github.com/SrihariPHS/Flick), at [flick.inkwork.studio](https://flick.inkwork.studio).

```bash
npm install
npm run dev        # work on it
npm run build      # check types and build into dist/
npm run preview    # look at the build
```

- The idea: ask once, then look up. Flick does the clicking, so the page is a day of things to look at, from first light to night.
- `src/App.tsx` lists the sections in order, `src/page/` has each one, and `src/styles.css` is how they look. `src/page/Hold.tsx` keeps a section still while you scroll past it, and settles on the nearest one when you stop.
- `src/view/` draws the photographs. Each has a depth map (`-far`), so near things move against far ones and mist can drift between
  ridges. A `-front` cut-out lets words stand behind a mountain. Anything marked `data-lens` is a clear pane that bends what is behind it.
  Without 3D graphics the plain photograph shows.
- `src/page/Bar.tsx` is Flick's pill drawn to the numbers in the app's own code. If the app's pill changes, change it there.
- `src/flick/` is the practice computer and the working pill, at the app's own sizes. `brain.ts` understands a few requests by itself
  and sends nothing anywhere.
- The look: cool mist, white and blue-black ink. The only strong colours are Flick's own blue and the dots each Flick works in. Surfaces are
  solid or completely clear, and buttons are always solid.
- `scripts/pictures.py` prepares the photographs from the originals.
- `public/mac.txt` and `public/windows.txt` are what the install lines run. Both follow Flick's main branch, whose `latest.txt` names the newest release.
- `npm run check` uses the built page the way a visitor would (serve it first with `npx vite preview --port 4319`). `node scripts/share.mjs` retakes the picture shown when the link is shared.
- The built page is on the `gh-pages` branch.

## Borrowed, with thanks

- Menu, press button and drawn ticks: [EasyUI](https://github.com/Surajmaurya1/easyui), MIT, © 2026 Suraj Maurya.
- Scrolling, moving words, tabs, questions, copy button, arrow link, dock, tooltips, message bubbles and switch: [beUI](https://beui.dev).
- Lettering: [Mona Sans](https://github.com/github/mona-sans), SIL Open Font License.
- Depth maps made with [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small), Apache 2.0.
- Photographs, all CC0, from Wikimedia Commons: Noville mountains in the morning (Romain Dupraz), Lake Placid, NY (Alex Shutin),
  Flying Through Fog (Mario Azzi), Foggy island (Peter Lewis), Big Sur in Fog (Jeremiah Davis),
  Vintage wine dinner for two (Stefan Johnson), Half moon (Jeremy Bishop),
  Hazy mountaintops at dusk (Fré Sonneveld) and Silverthorne peak at dusk (Nathan Anderson).
