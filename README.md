# From Vine to Glass — cinematic film prototype

An editorial prototype, not a real winery or a functional store. All footage
and bottle imagery are **temporary illustrative assets**, not the eventual
winery. Winery identity, location, production methods, services, and products
are not yet known. The three collection entries are fictional concepts; their
names and sensory language are not claims about actual wines.

## Run and verify

Use Node.js 24 and npm:

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

## Experience and architecture

The normal-motion experience now uses one sticky full-viewport WebGL canvas
from the origin through the wine exhibition and final pour. There are no
separate visual sections or rectangular product cards in this mode.
Native scrolling controls a single global timeline with stable hash anchors.
The three fictional wine studies appear individually in the same stage; choosing
one animates the bottle and changes the background tint. Reduced-motion users
and the optional reading mode receive an accessible document layout instead.

- `src/components/journey.tsx` owns the experience, accessible controls, the
  continuous product exhibition and the still-content alternative.
- `src/components/continuous-stage.tsx` owns the one persistent render surface,
  video lifecycle, scroll smoothing and finale playback hysteresis. It retains
  only the current and upcoming motion assets and releases other videos.
- `src/lib/world-renderer.ts` implements a two-texture WebGL compositor with
  directionally varied liquid-like displacement and warped reveals. The
  collection lighting is drawn in the same shader. It uses no additional
  runtime dependency and caps canvas resolution. This is an editorial
  illusion using existing footage, not an authored physically continuous
  camera path or liquid-physics simulation.
- `src/lib/world-timeline.ts` maps native scroll to reversible shot pairs,
  normalized transition progress and copy visibility. It also controls finale
  activation and reset thresholds.
- `src/content/world.ts` maps the existing clips, posters and collection
  concept to the shared timeline. `src/content/journey.ts` contains the content.
- The previous section-based components remain in source history/workspace
  for reference but are not mounted by the new Journey component.
- Pause stops ambient video and shader movement; scrolling continues to select
  story content. Low-data mode uses actual poster assets, and WebGL failures
  fall back to poster presentation. No cursor-following grape is present.
- The final video remains the temporary pour shot. It plays once on entry,
  holds its last frame and resets after leaving the finale threshold. A
  rights-cleared final grape-impact shot is still needed.

### Verification scope

The local source reconstruction passed type checking, lint, unit tests and a
production build. Chromium browser walkthrough verified the same WebGL canvas
through forward/reverse navigation, wine switching, direct navigation, low-data
rendering, reading mode, reduced motion and responsive mobile layout. Browser
playback was exercised using local synthetic test clips because the large
original GitHub videos could not be transferred to the test environment. The
actual repository clips are unchanged; original stills and bottles were used
for visual inspection. Test clips were not added to GitHub. Safari, actual
footage continuity and representative GPU/device performance remain pending.

## Footage and attribution

Pexels states that its photos and videos are free to use and modify, including
commercial use, subject to its restrictions. Attribution is not required but
is provided here. Do not imply endorsement or use the assets as a trademark;
recheck the [Pexels License](https://www.pexels.com/license/) and any property,
people, or brand rights before launch.

| File | Source | Treatment |
| --- | --- | --- |
| `public/videos/vineyard.mp4` | [Kmeel.com Videos, Person Walking on a Vineyard](https://www.pexels.com/video/person-walking-on-a-vineyard-9101576/) | 720p transcode of the 1440p source; ~8.2 MiB |
| `public/videos/grapes.mp4` | [Olena Ilinska, Close-up Footage of Grapes in the Vine](https://www.pexels.com/video/close-up-footage-of-graves-in-the-vine-5610287/) | Original 1080p download; ~6.3 MiB |
| `public/videos/harvest.mp4` | [E. Yorda, A Person Picking Grapes](https://www.pexels.com/video/a-person-picking-grapes-9947670/) | 720p transcode; ~8.3 MiB |
| `public/videos/transformation.mp4` | [Taiki Clochette, Automated Grape Processing in Modern Winery](https://www.pexels.com/video/automated-grape-processing-in-modern-winery-35149891/) | 720p transcode; ~8.2 MiB |
| `public/videos/cellar.mp4` | [cottonbro studio, A Man Walking Inside a Winery](https://www.pexels.com/video/a-man-walking-inside-a-winery-5537822/) | Eight seconds starting at six seconds, portrait 720p transcode; ~5.9 MiB |

| File | Source | Treatment |
| --- | --- | --- |
| `public/videos/pour.mp4` | [arvizum, Pouring red wine in a glass seen on a black background](https://mixkit.co/free-stock-video/pouring-red-wine-in-a-glass-seen-on-a-black-22733/) | First nine seconds of the 720p download; ~3.5 MiB |

The pour is available for commercial or personal use under the
[Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree), as
identified on its individual asset page. Mixkit also hosts restricted,
personal-use-only videos; do not assume the same license applies to other clips.

These are illustrative editorial stock shots, not footage of an actual client
or an endorsement by their creators. The five films and finale total roughly
40 MiB; the initial current and adjacent clips alone total ~14.5 MiB. Concurrent
decoding and full-file downloads may be expensive, particularly on mobile.
Measure network usage, memory, frame rates, and battery use on representative
devices before launch; add responsive encodes and a CDN. The framework's
development server does not represent a production CDN.

The exhibition uses [maja7777's isolated empty bottles](https://pixabay.com/illustrations/wine-bottles-transparent-isolated-2478449/),
cropped and tinted for the three concepts. The image is available under the
[Pixabay Content License](https://pixabay.com/service/license-summary/); it is
not product photography, and must not imply endorsement or be redistributed
standalone. Replace it with commissioned, rights-cleared imagery of actual
products before launch.

Temporary poster photographs:

- Grapes: [Lucas George Wendt, Unsplash](https://unsplash.com/photos/purple-grapes-in-close-up-photography-M9I9RWNGgb4).
- Vineyard: [Spencer DeMera, Unsplash](https://unsplash.com/photos/vineyard-rows-on-a-sunny-hillside-4ie4K0ESdNE).
- Wine glass: [Seval Torun, Unsplash](https://unsplash.com/photos/a-glass-of-red-wine-VKko5Ao1-iM).
- Harvest, processing, and cellar posters are still frames extracted from their
  corresponding Pexels clips above.

The photographs were published under the [Unsplash License](https://unsplash.com/license).
They are fallback stills, not winery imagery. Recheck all rights before launch.

## Finale production brief — not yet implemented

The current footer is a **temporary shot of wine being poured**, not the
requested grape-impact simulation. It does not demonstrate a grape, a
crown-shaped splash outside the rim, submersion, or a settled end state. Do not
approve it as the final animation.

Commission a single precomposited 4–6 second shot: a stationary, realistic
clear wine glass containing red wine on a dark luxury-studio set; a single
grape drops vertically into its center; high-speed slow motion shows an
asymmetric crown of translucent wine rising above and outside the rim, with
multiple physically plausible droplets falling back; the grape submerges and
the liquid settles. Camera, glass, liquid, lighting, reflections, refraction,
and shadows must be rendered or photographed together. Frame the shot with
generous clear space above and on both sides, with independently art-directed
landscape and portrait crops. Supply 24 fps 4K color-managed masters, web
encodes, first/settled stills, editable source or compositing passes, and
worldwide commercial web rights. Use a professional liquid simulation or a
controlled high-speed practical shoot; a CSS particle approximation is not a
substitute.

The footer player can use the completed shot in place of `pour.mp4`, but its
poster, timing, crop safety, message reveal, reduced-motion fallback, and device
behavior must be reviewed with the real asset. The current five-shot opening
likewise needs commissioned matched footage and transition handles, including
the requested continuous grape-to-vineyard opening, harvesting, crushing,
fermentation, ageing, and bottling. Commission isolated bottle photography or
production-quality models for the real range, with accurate product copy and
commercial rights. The current portrait cellar footage is heavily cropped on
wide screens, and the stock shots differ substantially in grade and setting.
