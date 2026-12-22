# Flick's website

```bash
npm install
npm run dev        # work on it
npm run build      # check types and build into dist/
npm run preview    # look at the build
```

- `src/sections/` is the page, top to bottom. `src/ui/Pill.tsx` is Flick's pill at the app's own sizes (`Pill.swift`).
- `src/ui/Companion.tsx` is the pill you can use on the page. It understands a few requests by itself and sends nothing anywhere,
  except that the microphone uses the browser's own speech service.
- `src/glass.ts` and `src/shaders.ts` draw the desktop and the glass, with no shadows: depth comes from layers, light and focus. Mark a box with `data-glass`
- `public/mac.txt` and `public/windows.txt` are what the install lines run. The Windows one is pinned to one release: change it with each new one.

## Borrowed, with thanks

- Bending of light in the glass: [Muggleee/liquid-glass](https://github.com/Muggleee/liquid-glass), MIT.
- Menu, tabs, questions, buttons and rolling numbers: [EasyUI](https://github.com/Surajmaurya1/easyui), MIT, © 2026 Suraj Maurya.
- Smooth scrolling, copy button, changing words and the notch: [beUI](https://beui.dev).
