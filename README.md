# Flick's website

The page for [Flick](https://github.com/SrihariPHS/Flick), at [flick.inkwork.studio](https://flick.inkwork.studio).

```bash
npm install
npm run dev        # work on it
npm run build      # check types and build into dist/
npm run preview    # look at the build
```

- `src/sections/` is the page, top to bottom.
- `src/flick/` is the practice computer and the working pill, at the app's own sizes. `brain.ts` understands a few requests by itself
  and sends nothing anywhere.
- `src/film/scenes.tsx` holds the film and the short demos. Each is drawn from the seconds since it began.
- `src/glass.ts` and `src/shaders.ts` draw the background and the desktop. Mark a box with `data-wall="x y zoom"` to show a piece of it.
- The look is flat colour from the app icon over real blur: no shadows, highlights, rims or gradients on anything.
- `public/mac.txt` and `public/windows.txt` are what the install lines run. The Windows one is pinned to one release: change it with each new one.
- The built page is on the `gh-pages` branch.

## Borrowed, with thanks

- Depth corridor, press button and drawn ticks: [EasyUI](https://github.com/Surajmaurya1/easyui), MIT, © 2026 Suraj Maurya.
- Smooth scrolling, dock, tabs, tooltips, message bubbles, switch, questions, buttons, notch and moving words: [beUI](https://beui.dev).
