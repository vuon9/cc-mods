# tet

![Apricot blossom over misty water, in light and dark mode](screenshot.png)

<sub>The background drawing on its own, in light and dark mode.</sub>

A Vietnamese New Year look for the Claude desktop and mobile apps: what spring brings, drawn simply. Yellow apricot buds open in the drizzle, and swallows come back over still water.

- **Light mode** is an early spring morning: rice-paper surfaces, a pale yellow sky and a warm glow behind the mist.
- **Dark mode** is the same place before dawn: deep leaf-green surfaces, with the yellow flowers as the brightest thing.
- **Background:** six flowers take turns unfolding from their buds, fine rain rings the water, mist drifts, and petals fall, all slowly. With reduced motion on, everything rests in place.
- **Messages:** yours is a red envelope with a gold edge. Claude's replies have no box: the drawing fades where the words sit, so you still see it behind them, and it stays bright at the right edge.

It follows the app's own light or dark mode. The terminal and editor extensions don't draw themes, so there it does nothing.

A session shows one theme at a time. Turn off any other theme mod before using this one.

Code blocks use the app's Claude Light and Claude Dark code themes while this look is on, since those take their background from it.

## Install

```bash
claude plugin marketplace add vuon9/cc-mods
claude plugin install tet@cc-mods
```

## Develop

From the repo root:

```bash
claude --plugin-dir plugins/tet
claude plugin test plugins/tet
```

`hooks/make-colors.js` and `hooks/make-colors.d.ts` are copied as they are from Claude Code's `plugin-authoring` skill. The drawing is in `hooks/scene.ts`, with every color in the `PALETTE` table at the top.
