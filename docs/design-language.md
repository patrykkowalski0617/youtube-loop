# The design language

This file is the durable definition of how the app looks and why. It describes
what the code already does, so a new surface can be built to match without
guessing, and a proposed change can be argued against something written down.

Tokens are the vocabulary; this is the grammar. The values live in
`src/index.css` (primitives and semantics) and `src/components/ui/tokens.ts`
(the TypeScript accessors). Nothing here repeats a value — if a number or a
colour appears below, it is quoted as evidence, not as the source of truth.

## The premise: every control is a real object

A control is not a rectangle with a colour. It is an object with a body, an
edge that catches light, a shadow it casts, and a way it responds to being
pressed. The app is an instrument, and instruments are things you touch: the
fretboard is wood, the dial is machined metal, the indicators are lamps. This
is why a flat, tinted rectangle always looks wrong here even when its colour is
correct.

## One light, from the top left

There is a single light source, above the page and to the left. Three places in
the code already fix that direction, and they agree:

- `cardSurface` keeps `borderRaised` on the top and left edges and switches to
  `borderShade` on the right and bottom.
- The toggle's knob body is `linear-gradient(160deg, metalLight, …, metalDark)`
  — the light end of the axis sits up and to the left.
- A fretboard string casts its shadow to the right: `3px 0 6px`.

It follows that:

- **The top and left edges are lit.** A 1px inset highlight along the top of a
  raised object — `hairlineTop`, or `inset 0 1px 0` in a bespoke surface — and
  the lighter border colour on the left.
- **The bottom and right edges are in shade.**
- **A body gradient runs 160deg**, light to dark, so the fall-off follows the
  same diagonal. A plain `180deg` is acceptable only on an object small enough
  that the lit top edge carries the direction by itself.
- **Shadows fall downwards, and there are two of them.** A soft cast shadow
  that places the object in the room (`shadowCast`, offset down, large blur,
  negative spread) and a tight contact shadow that pins it to what it rests on
  (`shadowContact`). One shadow alone reads as a sticker. On an object with a
  strongly modelled body the cast shadow may also drift a little to the right,
  away from the light.
- **A raised object is also shaded on the side the light comes from.** A shadow
  that sits only down and to the right says the lamp is lying on the surface.
  Ours is raised above it, so every lifted object carries a second, fainter
  shadow up and to the left — the light that would have reached the floor there
  is blocked by the object's own body. Its size is the object's height: roughly
  a third of the cast shadow's throw and about half its strength, growing as the
  object rises. The chord dial, being the highest thing on screen, shows it
  most; a card resting on the page shows barely a trace. The package's elements
  cast none of their own: the app gives them their height through the
  `--…-elevation` properties in `src/index.css`. It is in all three
  recipes already — `FLOATING_SHADOW`, `RAISED_RIM_SHADOW` and `cardSurface` —
  so composing with them carries it for free.
- **Two heights, two shadow categories.** Something resting _on_ the board —
  the fretboard itself, a brick, a card — casts the short, firm shadow above.
  Something floating _above_ the board — the chord dial, the sequencer
  dialog, the shape list — casts a **longer, slightly weaker** one: the throw
  roughly doubles, the blur grows, and the middle layer drops from
  `shadowCast` to `shadowContact` so the extra distance does not read as extra
  weight. That recipe is `--shadow-floating` in `src/index.css`, reached as
  `FLOATING_SHADOW` / `floatingShadow` in the app's `ui/tokens.ts`; use the constant when the element also needs inset shadows in
  the same declaration, the mixin when it does not. Height is a category, not a
  per-component decision — anything new that floats takes the same recipe.

- **A round object never wears a uniform outline.** A bright 1px ring all the
  way around reads as a sticker, because a real rim catches the light on one
  side and loses it on the other. Model it with directional inset shadows
  instead of a border — `raisedRim` in `ChordDial/mixins.ts` lights the top
  left and darkens the bottom right; `recessedRim` inverts that for anything
  set _into_ a surface, like the note inlays. On a rectangle, per-side border
  colours (`cardSurface`) do the same job.
- **A large surface is lit unevenly.** The dial's plate is a radial gradient
  centred up and to the left of the middle, not a flat fill, so the metal turns
  away from the light towards its far rim.

Never light an object from below, and never give two objects in the same view
different light directions.

## Materials

The app has a small, deliberate set of materials. Pick one; do not invent a
sixth without a reason.

| Material            | Where                        | How it is built                                                                                                                                                                                                                                                                                                                                 |
| ------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Machined metal**  | the dial, the hub            | 160deg body gradient light to dark, lit top and left edges, cast + contact shadow; radial knurling on the plate                                                                                                                                                                                                                                 |
| **Glass**           | the chord chips              | translucent body, `backdrop-filter: blur` over the plate, a bright top-left lip **and** a bright bottom-right exit edge — light passes through and gathers on the far side, which is the one place the metal rule inverts. `glassBody` in `ChordDial/mixins.ts`. Only ever over an untextured surface: over type or inlays the blur smears them |
| **Wood**            | the fretboard                | its own isolated palette in `GuitarFretboard/colors.ts` — never mixed with app tokens                                                                                                                                                                                                                                                           |
| **Ink / engraving** | labels, grooves, ring tracks | no body, no shadow; a hairline at low `fg` opacity, cut into the surface below                                                                                                                                                                                                                                                                  |
| **Light**           | LEDs, the active mode, glow  | `ember.*`, `color.led`, `color.brand`; emitted, never painted                                                                                                                                                                                                                                                                                   |

### Light is not paint

This is the rule that was most often broken. Amber and ember mean _this is lit_
— a lamp, an active state, a glow. They are never a large fill and never a
decorative accent. A chord button is metal whether or not it is selected; what
changes is the light on it. If a design needs a big block of colour to carry
meaning, the meaning is wrong, not the colour.

## Names

The objects are named after what they physically are, in code and in
conversation. A shared vocabulary is part of the design language: it is what
lets "the chip sits in the groove" be a precise instruction.

| Name         | What it is                                                                                                                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **dial**     | the large machined plate everything is mounted on (`ChordDial/parts.tsx` → `Dial`)                                                                                                                          |
| **chip**     | a raised round token you press — the chord buttons (`OuterRing` → `Chip`)                                                                                                                                   |
| **ring**     | a band that turns, carrying its own texture — the note ring                                                                                                                                                 |
| **well**     | the channel a ring is seated in; it has two walls, and they are lit oppositely                                                                                                                              |
| **groove**   | a narrow channel cut into a surface. Two walls close together, so the surface returns to the same level on both sides. A single shaded edge is a **step**, not a groove, and reads as two different heights |
| **chamfer**  | the bevel cut around an edge — the hairline just inside the dial's rim                                                                                                                                      |
| **knurling** | the fine radial texture that makes a turnable part look grippable                                                                                                                                           |
| **pointer**  | the machined index that marks a position and can be moved to another                                                                                                                                        |
| **lamp**     | anything that emits: LEDs, the glow on an active state                                                                                                                                                      |

## Colour

- **Components never hold raw colour.** Only `color.*` / `ember.*` from
  `@/components/ui`. Stylelint fails the build otherwise; the four places where
  raw colour is allowed are listed in CLAUDE.md.
- **Surfaces are mixtures, not separate values.** A raised body is
  `color-mix(in oklab, fg N%, bg)`. This keeps every surface on one ramp, so
  contrast stays predictable and a theme change moves everything together.
- **The neutral ramp is perceptual** (OKLCH in `:root`), so equal numeric steps
  read as equal visual steps. Trust the ramp instead of hand-tuning.

## Geometry and space

- **Optical gaps are equal.** Where elements of different sizes sit in a row or
  a ring, the gap between their _edges_ is what must match, not the gap between
  their centres. `ChordDial/geometry.ts` is the model: the gap is computed
  from the space left over, not chosen by eye, and the same gap separates every
  band including the outermost one from the rim.
- **An instrument is measured in fractions of itself.** The dial has no pixel
  size: one CSS variable carries its diameter (`min(360px, 88vw)`), and every
  band, gap and type size is a fraction of that variable — see
  `ChordDial/geometry.ts`. Fixed pixels would force a choice between fitting
  a 375px screen and being large enough to read; proportions refuse the
  choice. This is the one place type leaves the `font.*` scale, because the
  type is part of the object, not part of the page.
- **Spacing comes from `space.*`**, radii from `radius.*`, control heights from
  `element.*`. A bespoke pixel value needs a reason that is about the physical
  object, not about making something fit.
- **Circles are for the instrument's own logic** — the chord dial and the sequencer
  are circles because music is cyclic. Panels and lists are rectangles with
  `radius.md`.

## Type

One family: IBM Plex Sans, through `font.family`. Three weights in practice —
`light` for large numerals and names on objects, `normal` for body, `bold` for
emphasis. Scale from `font.xs` to `font.xxl`.

- Sentence case everywhere. **No all-caps labels**, no tracked-out eyebrows.
- A label on an object is the object's name, not a description of it.
- Numerals that are data (fret numbers, BPM, degrees) are set in the same
  family; the app has no monospace face and does not need one.

## Motion

Motion answers the hand. It shows what changed; it does not decorate.

- **Press and hover are immediate** (`duration.fast`): a key brightens, a
  surface lifts. Use `filter: brightness()` or a background step, not a jump in
  size that reflows neighbours.
- **Entrances stagger by position**, not by DOM order — the dial's points come
  in on `calc(var(--point-index) * …)`, so the ring assembles the way it is
  read.
- **The slow settle is reserved** for the app arriving (`settleIn`,
  `duration.settle`). Do not borrow it for ordinary state changes.
- Respect `prefers-reduced-motion`; the settle already does.

## What not to do

- A scrim behind something that should read as floating in the room. The chord
  dial's dialog has no backdrop for exactly this reason: the dial is an object on the
  desk, not a modal.
- A second accent hue. There is one warm light. A new colour needs a new
  meaning, and there are very few meanings left.
- The same border-radius on everything regardless of what the thing is.
- Conveying state with a flat colour fill when light, shadow or a lamp would
  say it more literally.

## Adding a new control

1. Decide its material from the table above.
2. Build the body: a 160deg gradient, light to dark, mixed from `fg` into `bg`.
3. Light the top and left edges, shade the bottom and right: `raisedRim` on a
   circle, per-side border colours on a rectangle. Never a uniform bright
   outline.
4. Give it both shadows.
5. Give it a press state that changes light, and a hover state that changes the
   surface.
6. If it indicates something, add a lamp — do not tint the body.

## On standards

The industry names for the two halves of this are **design tokens** (the
values; the W3C Design Tokens format is the emerging standard, and
`tokens.ts` + `:root` is this project's version of it) and a **style guide** or
design language (the rules; this file). Component libraries like Material or
Fluent publish the same pair. This project is small enough that the pair is all
it needs — there is no separate component catalogue, because the components
live in `src/components/ui` and are read directly.

This file is also wired to the assistant: `.claude/skills/design-language/`
loads it whenever UI work starts, so the rules are applied without being
restated each time.
