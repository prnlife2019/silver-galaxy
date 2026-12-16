import type { Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Silver Galaxy: a dark window where silver leads. A realistic night sky: fine stars that twinkle and wander a pixel or
// so, a soft silver Milky Way with a dust lane, bright stars whose spikes swell now and then, a rare meteor and a slow
// silver sheen. Sound is made by the app from the numbers below, stays off until the speaker in the session's title bar
// is pressed, and is meant to sit quietly under hours of work.
const SCENE_NAME = 'silver-galaxy'

const { theme, problems } = makeColors({
  label: 'Silver Galaxy',
  only: 'dark',
  roles: { accent: '#c3c8d4', danger: '#e0627a', success: '#5bb895', warning: '#dcae52', pro: '#9a78d6' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#060709',
        'surface-1': '#0c0d11',
        'surface-2': '#13151b',
        'surface-3': '#1b1d25',
        'text-primary': '#eceef3',
        'text-secondary': '#c8cbd4',
        'text-muted': '#a3a7b3',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE_NAME, glass: { blur: 18, tint: '#07080b', opacity: 0.62 } },
}

// Your own messages as a bubble of brushed silver with dark words.
const STYLE: ThemeStyle = {
  UserMessage: {
    color: '#0a0b0e',
    backgroundColor: '#c9cdd6',
    radius: 14,
    paddingX: 14,
    paddingY: 9,
    fill: { gradient: { angle: 135, stops: ['#eceef3', '#b3b7c2', '#dcdfe6', '#a9adb9'] } },
    shadow: { x: 0, y: 2, blur: 10, color: '#00000066' },
  },
}

// Quiet and sparse. A low bed, a soft pad, rare bell glints high up, and an airy shimmer. A press on the bare
// backdrop thumps a bass note (low at the left edge, higher toward the right) with a bell glint over it.
const SOUND: NonNullable<ThemeSetArgs['sound']> = {
  ambience: {
    reverb: 0.3,
    layers: [
      { wave: 'sine', drone: true, notes: ['A1'], gain: 0.2, filter: { type: 'lowpass', hz: 140 }, tremolo: { hz: 0.1, depth: 0.45 } },
      { wave: 'triangle', drone: true, notes: ['E3', 'A3', 'C#4'], gain: 0.045, filter: { type: 'lowpass', hz: 800, to: 1400 }, tremolo: { hz: 0.07, depth: 0.55 } },
      { wave: 'pink', drone: true, gain: 0.03, filter: { type: 'bandpass', hz: 3200, to: 5200 }, tremolo: { hz: 0.12, depth: 0.5 } },
      { wave: 'bell', notes: ['A6', 'C#7', 'E7', 'A7'], scatter: 0.16, attack: 0.003, release: 1.4, gain: 0.1 },
    ],
  },
  cues: {
    click: {
      reverb: 0.25,
      layers: [
        { wave: 'sine', notes: ['A1', 'B1', 'C#2', 'E2', 'F#2'], glide: -6, attack: 0.004, release: 0.6, gain: 0.5 },
        { wave: 'bell', notes: ['A5', 'C#6', 'E6', 'A6', 'C#7'], attack: 0.003, release: 1.2, gain: 0.16 },
      ],
    },
    send: {
      reverb: 0.2,
      layers: [
        { wave: 'bell', notes: ['E6', 'A6'], step: 0.07, release: 0.7, gain: 0.14 },
        { wave: 'sine', notes: ['A2'], attack: 0.004, release: 0.3, gain: 0.2 },
      ],
    },
    tool: { layers: [{ wave: 'bell', notes: ['A6'], release: 0.25, gain: 0.04 }] },
    done: {
      reverb: 0.45,
      layers: [
        { wave: 'bell', notes: ['A4', 'E5', 'A5', 'C#6'], step: 0.09, attack: 0.003, release: 1.8, gain: 0.14 },
        { wave: 'sine', notes: ['A1'], attack: 0.03, release: 1.2, gain: 0.22, filter: { type: 'lowpass', hz: 200 } },
      ],
    },
    ask: {
      reverb: 0.2,
      layers: [{ wave: 'bell', notes: ['E6', 'C#6'], step: 0.12, release: 0.9, gain: 0.15 }],
    },
    compact: {
      reverb: 0.3,
      layers: [{ wave: 'bell', notes: ['A5', 'E5', 'A4'], step: 0.1, release: 1.0, gain: 0.12 }],
    },
    error: {
      reverb: 0.15,
      layers: [{ wave: 'triangle', notes: ['D2', 'Bb1'], step: 0.15, attack: 0.01, release: 0.8, gain: 0.22, filter: { type: 'lowpass', hz: 500 } }],
    },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // While building: the line that would stop the desktop app painting the colors.
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // The fullest look first. A build that does not take sound, or style, refuses the whole set: try the next, plainer one.
    const attempts: ThemeSetArgs[] = [
      { ...LOOK, sound: SOUND, style: STYLE },
      { ...LOOK, sound: SOUND },
      LOOK,
    ]
    let reason = 'no attempt was made'

    for (const attempt of attempts) {
      try {
        const set = await $.theme.set(attempt)

        if (set.isDrawn) {
          return next(e)
        }

        reason = set.reason
        break
      } catch (error) {
        reason = String(error)
      }
    }

    $.ui.status(reason)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    if (e.props.scene !== SCENE_NAME) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A dark night sky filled with fine stars and a soft silver Milky Way with a dark dust lane, a faint hint of violet, and a few bright silver stars that slowly flare" />
  })
}
