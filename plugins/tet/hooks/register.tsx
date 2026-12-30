import type { Register, ThemeColors, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Rice paper and apricot yellow by day, dong-leaf green by night.
const { theme, problems } = makeColors({
  label: 'Tết',
  // The app paints these two code themes on this look's own card color. Any other keeps its own background.
  codeTheme: { light: 'claude-light', dark: 'claude-dark' },
  roles: { accent: '#d99a00', danger: '#c62828', success: '#4f8a3a', warning: '#d9772b', pro: '#b8527f' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#faf0d2',
        'surface-1': '#fdf6e3',
        'surface-2': '#fffbf1',
        'text-primary': '#2b1d14',
        'text-secondary': '#553f30',
        'text-muted': '#6b5644',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b1b16',
        'surface-1': '#1a352b',
        'surface-2': '#1f3c32',
        'surface-3': '#234237',
        'text-primary': '#f7f0da',
        'text-secondary': '#d5d8c2',
        'text-muted': '#a5b3a1',
      },
    },
  },
})

const COLORS: ThemeColors = {
  ...theme,
  inputs: {
    light: {
      ...theme.inputs.light,
      'bg-user-message': '#b3202a',
      'text-user-message': '#fff4d9',
    },
    dark: {
      ...theme.inputs.dark,
      'bg-user-message': '#8f1d24',
      'text-user-message': '#fff1d0',
    },
  },
}

const LOOK: ThemeSetArgs = {
  colors: COLORS,
  backdrop: { scene: 'tet', glass: { blur: 0, opacity: 0.82 } },
}

// Your message is a red envelope with a gold edge. Replies get no box, so the drawing shows behind them.
const STYLE: ThemeStyle = {
  UserMessage: {
    color: 'text-user-message',
    backgroundColor: 'bg-user-message',
    borderColor: '#e9b93a',
    borderWidth: 1,
    radius: 12,
    padding: 14,
    shadow: { y: 2, blur: 10, color: '#00000033' },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // The latest theme set stands, so this one goes after any other mod's.
    const result = await next(e)
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)

    try {
      await $.theme.set({ ...LOOK, style: STYLE })
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set(LOOK)
    }

    return result
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'tet') return next(e)

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A branch of yellow apricot blossom opening in fine spring rain, with swallows over misty water" />
  })
}
