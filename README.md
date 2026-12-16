# Silver Galaxy

A dark, realistic silver galaxy theme for the Claude desktop app.

- **Backdrop:** a night sky of thousands of fine stars, a soft silver Milky Way with a dark dust lane and a faint hint of violet, and a few bright stars whose thin spikes slowly swell and fade. Now and then a slow silver sheen passes over, and a rare meteor crosses. Everything drifts very slowly. With reduced motion turned on, the sky holds still.
- **Colors:** a near-black, neutral grey palette with silver accents, and brushed-silver bubbles for your own messages. Dark mode only.
- **Sound:** a low hum, a soft pad and rare high bell glints, with a bass thump and bell when you click the bare backdrop. It is off until you press the speaker in the title bar.

It is pure vector (no images, no fonts), so it stays light.

## Install

At the prompt of a terminal session:

```
/plugin install silver-galaxy --marketplace prnlife2019/silver-galaxy
```

From a shell:

```
claude plugin install silver-galaxy --marketplace prnlife2019/silver-galaxy
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `prnlife2019/silver-galaxy`, then Add plugin.

Answer `y` to add the marketplace, then pick a scope. The theme draws from the next session start.

## Check it

```
claude plugin validate .
claude plugin test .
```

The scene lives in `hooks/scene.ts` as one SVG string, and the colors, sound and message style are in `hooks/register.tsx`. `hooks/make-colors.js` is the color helper that ships with Claude Code's plugin-authoring skill.
