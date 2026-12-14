import type { Register, ThemeColors, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const { theme, problems } = makeColors({
  label: 'Fireside 1957',
  roles: { accent: '#c8a24c', danger: '#c0403a', success: '#5f9a6a', warning: '#d6953f', pro: '#8f7ac8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b1220',
        'surface-1': '#111a2c',
        'surface-2': '#172238',
        'surface-3': '#1b263d',
        'text-primary': '#f1ece0',
        'text-secondary': '#c9cfdc',
        'text-muted': '#9aa4b8',
      },
    },
  },
})

// An empty light half keeps the app's own light colors, so the look follows the app's mode.
const COLORS: ThemeColors = {
  ...theme,
  inputs: {
    light: {},
    dark: {
      ...theme.inputs.dark,
      'bg-user-message': '#22314f',
      'text-user-message': '#f1ece0',
      'bg-assistant-message': '#111a2c',
      'text-assistant-message': '#f1ece0',
    },
  },
}

const LOOK: ThemeSetArgs = {
  colors: COLORS,
  backdrop: { scene: 'fireside', glass: { blur: 0, opacity: 0.82 } },
}

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 26 },
  Heading: { fontFamily: ['serif'], italic: true, color: 'text-accent' },
  UserMessage: {
    color: 'text-user-message',
    backgroundColor: 'bg-user-message',
    borderColor: 'border-accent',
    borderWidth: 1,
    radius: 14,
    padding: 14,
    shadow: { y: 2, blur: 10, color: '#00000040' },
  },
  AssistantMessage: {
    color: 'text-assistant-message',
    backgroundColor: 'bg-assistant-message',
    borderColor: 'border',
    borderWidth: 1,
    radius: 10,
    paddingX: 16,
    paddingY: 12,
  },
  ToolUse: { color: 'text-secondary', backgroundColor: 'surface-2', radius: 8, paddingX: 10, fontFamily: ['mono'] },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set({ ...LOOK, style: STYLE })
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(LOOK)
    }

    if (!set.isDrawn && set.requestId === undefined) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Snow falling past a garland of old bulbs, a snowman, children playing and a sleigh in the sky" />
  })
}
