// Editorial placeholders: none of this imagery depicts a client winery.
export const chapters = [
  {
    id: "beginning", number: "01", label: "The Origin", progress: 0,
    video: "/videos/vineyard.mp4", poster: "/images/vineyard.jpg",
    line: "A story in the making", title: "Where the", emphasis: "story begins.",
    description: "Every story starts somewhere. Ours begins with a landscape.",
  },
  {
    id: "fruit", number: "02", label: "The Fruit", progress: 0.25,
    video: "/videos/grapes.mp4", poster: "/images/grapes-alt.jpg",
    line: "The fruit", title: "Small beginnings.", emphasis: "Endless possibility.",
    description: "A closer look at the fruit at the heart of the story.",
  },
  {
    id: "harvest", number: "03", label: "The Harvest", progress: 0.5,
    video: "/videos/harvest.mp4", poster: "/images/harvest.jpg",
    line: "The harvest", title: "A moment", emphasis: "worth waiting for.",
    description: "The passage from growing to gathering, held in a single gesture.",
  },
  {
    id: "transformation", number: "04", label: "The Transformation", progress: 0.75,
    video: "/videos/transformation.mp4", poster: "/images/transformation.jpg",
    line: "The transformation", title: "The beginning", emphasis: "of becoming.",
    description: "Fruit changes form, and a new chapter takes shape.",
  },
  {
    id: "time", number: "05", label: "The Art of Time", progress: 1,
    video: "/videos/cellar.mp4", poster: "/images/cellar.jpg",
    line: "The art of time", title: "Some things", emphasis: "cannot be hurried.",
    description: "A quiet interval between what was and what might be.",
  },
] as const;

export const laterChapters = [
  { id: "shop", number: "06", label: "The Collection" },
  { id: "taste", number: "07", label: "Beyond the Taste" },
  { id: "experience", number: "08", label: "Experience the Winery" },
  { id: "finale", number: "09", label: "The Final Drop" },
] as const;

// Names and sensory language describe design concepts, not actual products.
export const wines = [
  { id: "nocturne", number: "01", name: "Nocturne", type: "Red wine concept", mood: "Deep / expressive", note: "An imagined study in depth, shadow and a lingering finish.", colour: "red" },
  { id: "lumiere", number: "02", name: "Lumière", type: "White wine concept", mood: "Luminous / delicate", note: "An imagined study in light, clarity and quiet texture.", colour: "white" },
  { id: "rose", number: "03", name: "Rosée", type: "Rosé wine concept", mood: "Soft / vibrant", note: "An imagined study in warmth, colour and effortless movement.", colour: "rose" },
] as const;
