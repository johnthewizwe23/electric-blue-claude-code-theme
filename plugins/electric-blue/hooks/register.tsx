import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'
import { makeColors } from './make-colors.js'

const { theme, problems } = makeColors({
  label: 'Electric blue',
  only: 'dark',
  roles: { accent: '#2f7bff', danger: '#e5484d', success: '#3fb950', warning: '#d9a334', pro: '#a78bfa' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a0a0c',
        'surface-1': '#101013',
        'surface-2': '#16161a',
        'surface-3': '#1c1c21',
        'text-primary': '#eceeef',
        'text-secondary': '#c3c7ca',
        'text-muted': '#a0a4ab',
      },
    },
  },
})

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.a{animation:drift 38s ease-in-out infinite alternate;opacity:.55}
.b{animation:drift2 52s ease-in-out infinite alternate;opacity:.4}
.c{animation:pulse 14s ease-in-out infinite alternate;opacity:.35}
@keyframes drift{from{transform:translate(0px,0px)}to{transform:translate(140px,60px)}}
@keyframes drift2{from{transform:translate(0px,0px)}to{transform:translate(-160px,-50px)}}
@keyframes pulse{from{opacity:.2}to{opacity:.45}}
</style>
<defs>
<radialGradient id="g1"><stop offset="0" stop-color="#2f7bff" stop-opacity=".55"/><stop offset="1" stop-color="#2f7bff" stop-opacity="0"/></radialGradient>
<radialGradient id="g2"><stop offset="0" stop-color="#3a3dff" stop-opacity=".45"/><stop offset="1" stop-color="#3a3dff" stop-opacity="0"/></radialGradient>
<radialGradient id="g3"><stop offset="0" stop-color="#00a2ff" stop-opacity=".4"/><stop offset="1" stop-color="#00a2ff" stop-opacity="0"/></radialGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0c" stop-opacity="0"/><stop offset="1" stop-color="#050507" stop-opacity="1"/></linearGradient>
</defs>
<rect width="1600" height="1000" fill="#0a0a0c"/>
<ellipse class="a" cx="160" cy="80" rx="620" ry="420" fill="url(#g1)"/>
<ellipse class="b" cx="1480" cy="140" rx="560" ry="380" fill="url(#g2)"/>
<ellipse class="c" cx="800" cy="1050" rx="900" ry="300" fill="url(#g3)"/>
<rect y="500" width="1600" height="500" fill="url(#fade)"/>
</svg>`

const BASE: ThemeSetArgs = { colors: theme }
const sans = { fontFamily: ['sans'] as ['sans'] }
const LOOK: ThemeSetArgs = {
  ...BASE,
  backdrop: { scene: 'neon-glow', glass: { blur: 24, tint: '#0a0a0c', opacity: 0.7 } },
  style: {
    Text: sans,
    Heading: { ...sans, color: '#5c9dff', fontWeight: 'bold' },
    UserMessage: { ...sans, backgroundColor: '#0d1424', borderColor: '#2f7bff', borderWidth: 1, radius: 12, shadow: { x: 0, y: 0, blur: 18, color: '#2f7bff66' } },
    ToolUse: sans,
  },
}

const IS_ON = { plugin: 'electric-blue', key: 'isOn' } as const

async function apply($: EngineInterface) {
  const bad = problems.find(l => l.startsWith("Desktop won't paint"))
  if (bad) $.ui.toast(bad)
  let set
  try { set = await $.theme.set(LOOK) } catch (err) { $.ui.log(String(err)); set = await $.theme.set(BASE) }
  if (!set.isDrawn) $.ui.status(set.reason)
}

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'neon-glow') return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Slow drifting blue glows on black" />
  })
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'electric-blue',
      description: 'Electric Blue theme for this chat: /electric-blue on or /electric-blue off',
    })
    const { value } = await $.state.get(IS_ON)
    if (value === true) await apply($)
    return next(e)
  })

  on('command.run', { command: 'electric-blue' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg !== 'on' && arg !== 'off') return { text: 'Use /electric-blue on or /electric-blue off' }
    await $.state.set(IS_ON, arg === 'on', { lasts: 'transcript' })
    if (arg === 'on') {
      await apply($)
      return { text: 'Electric Blue is on for this chat.' }
    }
    await $.theme.clear()
    return { text: 'Electric Blue is off for this chat.' }
  })
}
