import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const BACKDROPS = [
  { id: 'desktop draws it', surface: 'desktop', scene: 'tet', isDrawn: true },
  { id: 'mobile draws it', surface: 'mobile', scene: 'tet', isDrawn: true },
  { id: "another mod's scene is left alone", surface: 'desktop', scene: 'fireside', isDrawn: false },
] as const

for (const row of BACKDROPS) {
  test(`backdrop: ${row.id}`, async ($, on) => {
    on('ui.render', () => ({ type: 'Box' }))
    const ui = await $.ui.mount({
      plugin: 'tet',
      surface: row.surface,
      component: 'Backdrop',
      props: { scene: row.scene, plugin: 'tet', glass: false },
    } as never)
    expect((await ui.findAll({ type: 'Svg' })).length).toBe(row.isDrawn ? 1 : 0)
  })
}

const START = { source: 'startup', cwd: '/work' } as never
const isDrawn = { value: { isDrawn: true, requestId: 'r1' } } as never

test('the look is set after other mods, for both modes, with no paint problem', async ($, on) => {
  const calls: string[] = []
  let look: ThemeSetArgs | undefined
  on('session.start', (_, e) => {
    calls.push('other mods')
    return e as never
  })
  on('ui.toast', (_, e) => {
    calls.push(`toast: ${JSON.stringify(e)}`)
    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    calls.push('theme.set')
    look = e as ThemeSetArgs
    return isDrawn
  })

  await $.session.start(START)

  expect(calls).toEqual(['other mods', 'theme.set'])
  expect(Object.keys(look!.colors!.inputs).sort()).toEqual(['dark', 'light'])
  expect(look!.backdrop).toEqual({ scene: 'tet', glass: { blur: 0, opacity: 0.82 } })
  expect(look!.style).toBeDefined()
})

test('a build that refuses the message style still gets the colors and the scene', async ($, on) => {
  const looks: ThemeSetArgs[] = []
  on('session.start', (_, e) => e as never)
  on('ui.log', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    if ((e as ThemeSetArgs).style !== undefined) throw new Error('unknown attribute style')
    looks.push(e as ThemeSetArgs)
    return isDrawn
  })

  await $.session.start(START)

  expect(looks.map(look => Object.keys(look).sort())).toEqual([['backdrop', 'colors']])
})
