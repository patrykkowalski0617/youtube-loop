# Real UI

The extension looks like real musical equipment: synthesizers and studio
hardware, not flat web panels. The dial and the fretboard from
`@patryk/instrument` set the bar; their design language is in
`guitar-shape-lib/docs/design-language.md`.

## Rules

- Every control is an object with a body, an edge that catches light, a shadow
  and a way it answers a press.
- One light, above and to the left: top and left edges are lit, bottom and right
  are shaded, bodies fall off at 160deg.
- Shadows come from the elevation tokens in `tokens.css`, never from a local
  value. An object casts a tight contact shadow and a soft cast shadow.
  Heights: a key on a panel, a board resting on the page, a floating object
  (windows, dial, taskbar), the docked drawer.
- Materials: chassis (windows, drawer, taskbar), key (buttons), well (inputs,
  readouts, tracks, lists), glass (one material, the `--glass-*` tokens and
  `GlassLens`, for the dial's plate and the plate under the position markers).
- A key that is on is pressed in: sunken edge, darker body, shadow inside. That
  is the whole indication: no tint, backlight, lamp or diode. A thing is
  either raised, casting a shadow around itself, or pressed, with the shadow
  inside: never both, and no glow spills outwards. A window that is running but
  minimised stays raised with an accent lower edge.
- Keys come in two materials. Bone is what plays or acts: transport, points,
  drawers, history and the buttons inside windows. Graphite shows or hides a
  panel. Bone is also the material of the note pucks and the piano's white keys.
- A new control has the height, type size and key material of its neighbours.
- Readouts are lit digits in a well.
- One finish in both YouTube themes: hardware does not change colour with the
  page.
- One typeface. Sentence case, no all-caps legends.

`styles/hardware.css` is the only place that gives a surface, key or well its
material; component stylesheets keep the layout.

## Layers

From the bottom: the page overlay (fretboard), windows (the one last touched on
top), the side drawer, the taskbar. Anything that behaves as a window is a
window of its own, never a child of the taskbar.

## Plan

| id  | what                                                         | state |
| --- | ------------------------------------------------------------ | ----- |
| U1  | This rule, recorded                                          | done  |
| U2  | Full speed as a lamp key inside the fixed tempo              | done  |
| U3  | Finish, material and elevation tokens; package elevations    | done  |
| U4  | Chassis: windows, taskbar, tempo flyout, drawer              | done  |
| U5  | Fragments window: keys, wells, readouts, list, transport     | done  |
| U6  | Drawer contents: saved videos, tags, settings, statistics    | done  |
| U7  | Timeline, shape window and anything still flat               | done  |
| U8  | The package's colours, once it exposes `--instrument-color-` | done  |
