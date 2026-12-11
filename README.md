# Mission Control

A macOS-style workspace overview for [Omarchy](https://omarchy.org), as a shell plugin.

Based on [AndyWeiBoan/omarchy-mission-control](https://github.com/AndyWeiBoan/omarchy-mission-control).
This version adds a touchpad swipe that follows your fingers, and a smoother,
GPU-transformed animation.

![Mission Control showing six desktop thumbnails across the top and the current desktop's window shrunk out beneath them](preview.png)

A Spaces strip across the top, and underneath it the current desktop's windows
shrunk out so none overlaps, each with its app icon; the title shows for the
window under the pointer. Click a window to jump to it, click a desktop to
switch to it (the overview stays up, so you can pick a window there next). The
strip shows live thumbnails from the first frame -- with a "+" at the right end
for a new desktop and an "x" on each thumbnail to remove one. Drag a window
onto a thumbnail (or onto the "+") to move it there.

Three modes, as in macOS:

| Mode | What it shows | Open with |
| --- | --- | --- |
| **Mission Control** | the Spaces strip and the current desktop's windows | F8, four fingers up |
| **App Exposé** | one app's windows from every desktop, packed side by side; windows the dock has minimized in a smaller row underneath; `Tab` moves on to the next app | F9 (or SHIFT+F8), four fingers down |
| **Show Desktop** | every window slid out to the nearest screen edge, only a sliver left, so the wallpaper is clear | CTRL+F8 |

Pressing the same key again closes; another mode's key switches in place, the
windows gliding to their new places.

The open is two-phase, and that is the whole point: the surface goes up with
every window drawn at its real size and position — pixel-for-pixel the desktop
you were already looking at — and only then do the windows shrink into place. So
your desktop appears to shrink, rather than a different-looking screen fading in
over it.

The thumbnails are live, including windows on workspaces you cannot currently
see.

## Install

```bash
omarchy plugin add https://github.com/henriSchulz/omarchy-mission-control --enable
```

Then bind keys — plugins cannot bind keys themselves. In `~/.config/hypr/bindings.lua`:

```lua
-- As Hyprland events straight to the plugin: no process per key press.
o.bind("F8", "Mission Control", hl.dsp.event("mission-control toggle"))
o.bind("SHIFT + F8", "App Exposé", hl.dsp.event("mission-control toggle app"))
o.bind("CTRL + F8", "Show Desktop", hl.dsp.event("mission-control toggle desktop"))
```

Any key works; F8 is only what this machine had free. The shell's IPC works
too, if you prefer it: `omarchy-shell shell toggle henri.missioncontrol
'{"mode":"app"}'` (modes `mission`, `app`, `desktop`; `app` also takes
`"app":"<app id>"`).

For the legacy (non-Lua) Hyprland config format, see [`install/bindings.conf`](install/bindings.conf).

Touchpad gestures are optional and live in [`install/gestures.lua`](install/gestures.lua).
The overview tracks a four-finger vertical swipe live: the windows shrink as your
fingers move, and on release it settles open or closed by distance and speed.
Up is Mission Control, down is App Exposé of the app you are in (macOS).
A four-finger sideways swipe inside the overview slides between desktops, the
next one coming in beside the current one; outside it stays Hyprland's normal
workspace swipe.
Needs Hyprland 0.56+ (gesture callback tables). Log out and back in after adding it.
Edits to the plugin need `omarchy restart shell`: the shell's hot reload does not
re-create this always-loaded overlay.

For a smooth open, also turn off Hyprland's own layer fade for this surface:

```lua
hl.layer_rule({ match = { namespace = "mission-control" }, no_anim = true, animation = "none" })
```

## Removal

```bash
omarchy plugin disable henri.missioncontrol
omarchy plugin remove  henri.missioncontrol
```

Then delete the two binds you added to `bindings.lua`, and the gestures from
`input.lua` if you added those.

The plugin writes nothing outside its own folder — no config files, no state, no
autostart entries, nothing in `~/.local`. Removing it leaves nothing behind, and
disabling it is enough to stop it being mounted. The keybindings are the only
thing it asks you to change, and you make that change yourself.

## Keys

| Key | Action |
| --- | --- |
| `←` `→` | Walk the Spaces strip — switches desktop **without** closing, so you can look before you leap |
| `↑` `↓` | Move between the windows of the current desktop |
| `Tab` | Cycle windows; in App Exposé, the next app |
| `Space` | Quick Look: the selected window grows to fill the screen, `Space` or `Esc` puts it back |
| `Alt` (hold) | Show the "x" on every desktop thumbnail |
| `1`–`9` | Jump straight to that desktop; the number of the desktop you are on opens the selected window (like `Enter`) |
| `Enter` | Open the selected window |
| `Esc`, click the backdrop | Close |
| `CTRL`+`↓` / `CTRL`+`↑` | Close (mirrors whatever opened it) |

Clicking a desktop thumbnail switches to it and stays open. Clicking a window
focuses it and closes. Dragging a window onto a thumbnail moves it to that
desktop; onto the "+" it goes to a new one. The "x" on a thumbnail moves its
windows to the desktop on its left and renumbers the ones after it, so
`SUPER`+`n` stays gap-free. A desktop added with "+" lives in the plugin until
something lands on it (Hyprland only creates a workspace then) -- it survives
the overview closing, not a shell restart.

Drag a desktop thumbnail along the strip to reorder the desktops; the others
slide aside to make room. The numbers stay in place and the windows move, so
`SUPER`+`n` follows the new order, and you stay on the desktop you were on.
Needs the Lua config (all moves go to Hyprland as one Lua call).

While the pointer is on the strip, the ring around the selected window in the
big view hides, so the only highlight is the one under the pointer. The
selection stays: the keys still act on it, and the ring comes back on the
window under the pointer once it returns to the big view.

## Settings

The Spaces strip previews have a few optional extras, all off by default, and
the selection ring's width can be set. They live in the plugin's own entry in
`~/.config/omarchy/shell.json`, the object in `plugins` whose `id` is
`henri.missioncontrol`. The plugin only reads that file; changes apply live,
also while the overview is open. With every extra on and a thicker ring:

```json
{
  "id": "henri.missioncontrol",
  "stripSpread": true,
  "stripOverflow": 0.10,
  "stripSpreadMax": "auto",
  "stripDepth": true,
  "stripTallPreviews": true,
  "stripWindowClick": true,
  "stripWindowHover": true,
  "selectionWidth": 6,
  "selectionColor": "accent"
}
```

| Key | Default | What it does |
| --- | --- | --- |
| `stripSpread` | `false` | Overlapping windows in a preview are spread apart, so each one shows |
| `stripOverflow` | `0.10` | How far spread windows may reach past the preview, as a share of it, to the sides (half that below); 0 to 0.25, 0 keeps them inside when they fit. Only used with `stripSpread` |
| `stripSpreadMax` | `auto` | How many of a desktop's most recent windows a spread preview shows; auto shows as many as stay readable at the preview's size, at most 6 and at least 2; the rest show as +N. A number is 1 to 12, rounded. Only used with `stripSpread` |
| `stripDepth` | `false` | Spread windows cast a shadow, have a thin edge and sit above the preview's border; the desktop behind them darkens a step |
| `stripTallPreviews` | `false` | Previews use up to the full strip height; the numbers sit below the previews |
| `stripWindowClick` | `false` | Clicking a window in a preview focuses that window instead of switching desktop |
| `stripWindowHover` | `false` | The pointer on a window in a preview outlines that window in the selection colour, like the selection ring, and the preview's own border stays at rest |
| `stripCurrentBorder` | `true` | The desktop you are on gets the bright border. `false`: only its number marks it, so the only bright border is the one under the pointer |
| `selectionWidth` | about 3 px, scaled to the screen | Width of the ring around the selected window in the big view only (the window outline in a preview stays thin), in px; 1 to 12, rounded. The ring sits outside the window, so it frames the whole window |
| `selectionColor` | `"accent"` | Colour of the ring around the selected window in the big view and of the window outline in a preview, as a theme role that follows a theme switch: `"accent"` (the theme accent) or `"foreground"` (the theme text colour), or another role of the shell's palette (`"muted"`, `"urgent"`, `"background"`). A literal colour such as `"#ffffff"`, `"white"` or `"#ccffffff"` overrides the theme; an invalid value keeps the accent |

## Requirements

Nothing to install — everything it uses ships with Omarchy.

One external command: the bundled `bin/wallpaper-token` runs as a POSIX shell
and uses coreutils `readlink`/`stat`/`basename` to read file metadata about
Omarchy's `current/background` link. It prints a short cache token, never a
path; the wallpaper is always loaded through the link itself.

- Omarchy with shell plugin support (`omarchy plugin list` works)
- Hyprland — window geometry comes from its IPC, and thumbnails from
  `wlr-screencopy`
- **Persistent workspaces**, if you want the strip to be stable. Hyprland only
  creates a workspace when something lands on it, so without pinning them the
  strip grows and shrinks as you work. In `~/.config/hypr/looknfeel.lua`:

  ```lua
  hl.workspace({ id = 1, persistent = true })  -- ... and so on for 2..N
  ```

  It works without this; the strip is just less stable.

## Testing without touching the screen

`tests/harness.sh` runs the plugin in its own Quickshell instance on a headless
output only (`MISSION_CONTROL_TEST_SCREEN`), never taking the keyboard, and
exposes it over IPC (`open '{"mode":"app"}'`, `hide`, `state`, and `panel`
for poking at the overlay). `grim -o HEADLESS-1` then shows what it drew.
The shell's copy is untouched, and so is the user's monitor.

## Theming

Labels follow the shell's menu font, so `OMARCHY_MENU_FONT` is honoured and the
plugin matches the rest of Omarchy. The background is your real wallpaper, read
from Omarchy's `current/background` link, so a theme switch is picked up with no
reload.

The overview is deliberately **not** blurred — macOS does not blur the desktop
in Mission Control either; only the Spaces strip along the top is a frosted
band.

Earlier versions of this file warned against adding a compositor `blur = true`
layer rule for the `mission-control` namespace, on the grounds that it set
hyprbars' title bars flickering. That was wrong. The flicker is
[hyprwm/hyprland-plugins#697](https://github.com/hyprwm/hyprland-plugins/issues/697):
Hyprland's blurred-texture path leaves `glStencilMask` at `0x00`, so hyprbars'
rounded-corner mask silently writes nothing and the bar is tested against the
previous surface's discard mask. It has nothing to do with this plugin, and a
blur rule here is harmless.

## Motion

Every animation follows [docs/ANIMATION-SPEC.md](docs/ANIMATION-SPEC.md). The
tokens -- durations, curves, distances -- live in `Motion.qml`, and nothing
else in the plugin carries a number for any of them. Reduced motion removes
every move and scale and leaves short fades. It follows the system-wide switch
(System Settings > Accessibility > Reduce motion, stored as
`var reduceMotion = true` in `~/.local/share/henri-ui/Prefs.js`, read as a plain
file and watched) -- or set `MC_REDUCED_MOTION=1` in the shell's environment
(`hl.env("MC_REDUCED_MOTION", "1")` in `~/.config/hypr/looknfeel.lua`, then log
out and back in); `MC_REDUCED_MOTION=0` forces it off.

While the fingers are down nothing is animated at all: every touchpad update
sets the position, so the windows sit under the fingers.

One thing is not a fixed curve: a released swipe. A curve starts from
standstill, so the windows stopped under the lifting fingers and set off again.
On release (opening, closing, and the sideways swipe between desktops) a
critically damped spring takes over at the fingers' speed (measured over the
last 100 ms of updates) and runs to the end of the way; its rate is `Motion.springRate(<token duration>)`,
the spring that is home after the duration the timed version takes, and speed
that would carry it past the target is trimmed. Keys and clicks use the curves
as before.

## Why not hyprexpo

hyprexpo does a similar job inside the compositor, but it is a render pass, not
a client: it clears the whole monitor to `bg_col` every frame, so a transparent
`bg_col` still paints black and nothing shows through from underneath, and
`wallpaper_bg = 1` draws Hyprland's *built-in* wallpaper, which Omarchy does not
use. Owning a surface is the only way to get the real desktop behind the
overview.

Both were measured rather than assumed — see [docs/FINDINGS.md](docs/FINDINGS.md).

## Performance

The plugin declares `keepLoaded: true`, so the shell mounts it at startup and it
stays mounted, hidden, until summoned. That is not an optimisation detail, it is
the difference between usable and not: a standalone predecessor launched a
Quickshell process per keypress and took ~340ms before anything appeared —
~145ms of Qt/QML startup plus ~190ms decoding a 5120×2880 wallpaper, neither
avoidable per launch. Mounted once, `summon` to mapped surface measures 37–48ms
on this machine.

Window captures run only while the overview is shown, so a mounted-but-hidden
plugin costs nothing beyond the decoded wallpaper it is holding.

## Licence

MIT — see [LICENSE](LICENSE).
