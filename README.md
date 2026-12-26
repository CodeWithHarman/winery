# From Vine to Glass — grape journey prototype

An interactive animation study, not a finished winery or commerce site. All brand language is placeholder copy; no winery identity, location, products, or production practices are asserted. The grape's journey is symbolic, not a depiction of actual winemaking.

## Run

Requires Node.js 22.18 or newer (Node.js 24 LTS recommended); the timeline tests use Node's built-in TypeScript support.

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

## Architecture

`src/lib/timeline.ts` maps normalized native scroll progress to the opening photographic frame. `src/lib/grape-timeline.ts` maps opening and finale progress to the grape lifecycle; its thresholds are deterministic in both directions. `src/components/journey.tsx` uses one requestAnimationFrame scheduler for scroll, pointer input, scene properties and damped grape movement. It stops scheduling when the grape settles and removes listeners on unmount. The fixed grape layer never captures pointer input. On touch it follows a scroll-driven path; when it overlaps important content it becomes translucent.

The lifecycle is `ATTACHED` → `DETACHING` → `FREE_FALL` → `CURSOR_FOLLOW` as opening progress advances; finale progress takes over with `APPROACHING_GLASS` → `DROPPING_INTO_WINE` → `SPLASH` → `SUBMERGED`. Reverse scrolling evaluates the same states and effects backwards. The footer in `src/components/wine-finale.tsx` contains a marker positioned over the temporary photograph's wine surface. The controller measures that marker after layout and resize, and clips the grape below it. The splash and ripples are scroll-scrubbed CSS effects, not a liquid simulation. A direct jump to a later point intentionally displays that point of the timeline rather than replaying elapsed animation.

The glass photograph is lazy-loaded. If imagery fails, an explanatory status is shown and the text/navigation remain available. Reduced-motion users get a static reading layout without the moving grape, particles or splash. The photographic/CSS renderer does not require WebGL and has no WebGL resources to dispose.

## Temporary assets and limitations

- Grapes and cutout: [Lucas George Wendt, Unsplash](https://unsplash.com/photos/purple-grapes-in-close-up-photography-M9I9RWNGgb4). The cutout was made from the same photograph; the original grape remains in the static background. Detachment, lighting and occlusion are approximations, not a seamless 3D separation. The background has subtle light and particle motion, not independently animated vines.
- Vineyard: [Spencer DeMera, Unsplash](https://unsplash.com/photos/vineyard-rows-on-a-sunny-hillside-4ie4K0ESdNE).
- Wine glass: [Seval Torun, Unsplash](https://unsplash.com/photos/a-glass-of-red-wine-VKko5Ao1-iM). The surface marker is calibrated to this image and must be adjusted when replacing it.

The source photographs were published as free under the [Unsplash License](https://unsplash.com/license). They are illustrative stand-ins, not imagery of the eventual winery. Re-check rights before launch.

The collection, winery visit, reservations, contact, social, privacy and legal information are not configured. Unavailable destinations are labeled rather than linked to invented services or policies.

## Next milestone

Commission a coherent grape cluster with a removable grape, a matching transparent or 3D grape, and a glass/splash sequence with calibrated foreground occlusion. Replace the photo dissolve with a progressively loaded, art-directed sequence or 3D scene. The full-screen photo layers and per-frame element measurements need frame-time and memory profiling on real mobile devices; 60 FPS has not been established.
