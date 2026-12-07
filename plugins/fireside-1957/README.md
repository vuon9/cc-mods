# fireside-1957

A Christmas look for the Claude desktop and mobile apps, slow and quiet like an old holiday record played late at night.

- **Colors:** midnight blue surfaces, warm ivory text, and brass gold, holly red and pine green accents. Code blocks take their colors from the same accents.
- **Background:** snow falling at three depths, a garland of old-style bulbs that glow softly, a snowman, two kids in a snowball fight, and a reindeer sleigh that crosses the sky every couple of minutes. With reduced motion on, everything rests in place.
- **Messages:** serif text, your messages in a navy bubble with a gold border, and Claude's replies on navy cards.

The look shows only when the app is in dark mode. In light mode the app keeps its own colors and the background is hidden. The font and bubble shapes stay in both modes, since a theme can switch colors by mode but not shapes.

The terminal and editor extensions don't draw themes, so there it does nothing.

## Install

```bash
claude plugin marketplace add vuon9/cc-mods
claude plugin install fireside-1957@cc-mods
```

Turn the app to dark mode to see it. A desktop session picks it up when it starts, after its first message.
