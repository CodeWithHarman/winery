// Editorial placeholders: none of this imagery depicts a client winery.
export const chapters = [
  {
    id: "beginning", number: "01", label: "The Origin", progress: 0,
    video: "/videos/vineyard.mp4", poster: "/images/vineyard.jpg",
    line: "A story in the making", title: "Where the", emphasis: "story begins.",
    description: "Sunlight, soil and the rhythm of the seasons shape the fruit before harvest.",
  },
  {
    id: "fruit", number: "02", label: "The Fruit", progress: 0.25,
    video: "/videos/grapes.mp4", poster: "/images/grapes-alt.jpg",
    line: "The fruit", title: "Small beginnings.", emphasis: "Endless possibility.",
    description: "As grapes ripen, their sugars, acidity and aromas change, helping determine when to harvest.",
  },
  {
    id: "harvest", number: "03", label: "The Harvest", progress: 0.5,
    video: "/videos/harvest.mp4", poster: "/images/harvest.jpg",
    line: "The harvest", title: "A moment", emphasis: "worth waiting for.",
    description: "Harvest brings the fruit from the vineyard to the cellar, where the next transformation begins.",
  },
  {
    id: "transformation", number: "04", label: "The Transformation", progress: 0.75,
    video: "/videos/transformation.mp4", poster: "/images/transformation.jpg",
    line: "The transformation", title: "The beginning", emphasis: "of becoming.",
    description: "During fermentation, yeast converts grape sugars into alcohol. The winemaker guides the pace and conditions.",
  },
  {
    id: "time", number: "05", label: "The Art of Time", progress: 1,
    video: "/videos/cellar.mp4", poster: "/images/cellar.jpg",
    line: "The art of time", title: "Some things", emphasis: "cannot be hurried.",
    description: "As wine matures, its structure and aromas can evolve. Some styles spend time in oak before bottling.",
  },
] as const;

export const laterChapters = [
  { id: "shop", number: "06", label: "The Collection" },
  { id: "taste", number: "07", label: "Beyond the Taste" },
  { id: "ritual", number: "08", label: "The Ritual" },
  { id: "experience", number: "09", label: "Experience the Winery" },
  { id: "finale", number: "10", label: "The Final Drop" },
] as const;

// Names and sensory language describe design concepts, not actual products.
export const wines = [
  { id: "nocturne", number: "01", name: "Nocturne", type: "Red wine concept", mood: "Deep / expressive", note: "An imagined study in depth, shadow and a lingering finish.", colour: "red", display: "Red", sensory: "Notice the depth of colour, the drying sensation of tannins and the way aromas linger after a sip." },
  { id: "lumiere", number: "02", name: "Lumière", type: "White wine concept", mood: "Luminous / delicate", note: "An imagined study in light, clarity and quiet texture.", colour: "white", display: "White", sensory: "Pay attention to brightness, acidity, texture and the balance between freshness and richness." },
  { id: "rose", number: "03", name: "Rosée", type: "Rosé wine concept", mood: "Soft / vibrant", note: "An imagined study in warmth, colour and effortless movement.", colour: "rose", display: "Rosé", sensory: "Explore the colour, freshness and texture, and consider how the finish changes as the wine warms." },
] as const;

export type Wine = (typeof wines)[number];
