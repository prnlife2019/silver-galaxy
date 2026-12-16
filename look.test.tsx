import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'silver-galaxy',
  component: 'Backdrop',
  requestId: 'sg-1',
  props: { scene: 'silver-galaxy', plugin: 'silver-galaxy', glass: { blur: 18, tint: '#0b0d1c', opacity: 0.64 } },
} as const

test('the theme is set at session start with colors, backdrop, sound and style', async ($, on) => {
  let seen: Record<string, unknown> | undefined

  on('theme.set', (_, e) => {
    seen = e as Record<string, unknown>

    return { value: { isDrawn: true, requestId: 'sg-1' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(seen).toBeDefined()
  expect(Object.keys(seen ?? {}).sort()).toEqual(['backdrop', 'colors', 'overrideColorScheme', 'sound', 'style'])
})

test('the backdrop draws the scene as an Svg on the desktop and the phone', async ($, on) => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    const svg = await ui.find({ type: 'Svg' })

    expect(svg).toBeDefined()
    await ui.unmount()
  }
})

test('a scene that is not ours is left alone', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BACKDROP, props: { ...BACKDROP.props, scene: 'other' }, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})
