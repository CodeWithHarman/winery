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

- `src/content/journey.ts` contains the five-shot manifest, ten chapter labels,
  and clearly fictional collection concepts.
- `src/components/use-cinematic-director.ts` measures native scrolling and
  coordinates visibility, reduced motion, low-data mode, chapter navigation,
  and footer-entry hysteresis. `src/lib/timeline.ts` maps the scroll position
  to a reversible, eased overlap. It does not seek a video with scroll.
- `src/components/film-stage.tsx` uses normalized shot contributions and a
  fixed layer order. The lowest participating layer stays opaque throughout
  a dissolve; incoming shots contribute only after a decoded frame or an
  explicit poster fallback. A time-based easing function continues the blend
  after scrolling stops and keeps the outgoing shot loaded until its
  contribution reaches zero. The preceding and following shots can preload;
  offscreen media unloads. Rapid jumps may briefly retain several shots.
- `src/components/cinematic-video.tsx` owns each video's load and playback
  lifecycle. A failed autoplay attempt exposes a play button; a loading error
  reports a status and uses the poster instead.
- `src/components/wine-collection.tsx` presents three asymmetric bottle
  campaigns with animated expandable studies and a synchronized tasting
  selector. The tasting guidance is general, and the designs remain fictional.
  The Ritual chapter adds educational tasting guidance. The winery invitation
  reuses the existing vineyard clip while visible via `experience-film.tsx`,
  with a poster fallback. No checkout, stock, pricing or booking is implied.
- `src/components/wine-finale.tsx` mounts the temporary pour only on meaningful
  footer entry, plays it once, holds the end frame, and unloads/reset it on
  exit. A static glass photograph is available when media is unavailable.
- A persistent pause control and a low-data switch are provided. System
  `prefers-reduced-motion` disables video playback; `Save-Data`, when exposed
  by the browser, initially enables low-data mode. All story text, navigation,
  and the collection work without moving media. No WebGL is required.
- Decorative videos are muted and inline; they have no required audio or
  informational captions. The static story is accessible with reduced motion.
- The overlapping shots are **editorial dissolves** between unrelated stock
  footage, not physical continuity or match cuts. Commission matched footage
  and transition handles before claiming a continuous film.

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
