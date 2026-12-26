import { chapters, wines } from "./journey";

export type FilmShot = {
  id: string;
  title: string;
  emphasis: string;
  description: string;
  poster: string;
  video: string;
  treatment: "film" | "collection" | "finale";
  at: number;
};

// A single timeline, including the product experience and the final film.
// Values are stable destinations for keyboard shortcuts and deep links.
export const worldShots: readonly FilmShot[] = [
  ...chapters.map((chapter, index) => ({
    ...chapter,
    title: ["Born of", "A season", "Gathered", "Nature", "Made by"][index],
    emphasis: ["nature.", "in the sun.", "by hand.", "transforms.", "time."][index],
    treatment: "film" as const,
    at: [0, 0.14, 0.29, 0.43, 0.57][index],
  })),
  { id: "shop", title: "An expression", emphasis: "of nature.", description: "Explore three imagined wine styles.", poster: "/images/transformation.jpg", video: "/videos/transformation.mp4", treatment: "collection", at: 0.76 },
  { id: "finale", title: "From vine", emphasis: "to glass.", description: "Every glass has a story.", poster: "/images/glass.jpg", video: "/videos/pour.mp4", treatment: "finale", at: 1 },
];

export const bottleImages: Record<(typeof wines)[number]["colour"], string> = {
  red: "/images/demo-red.png",
  white: "/images/demo-white.png",
  rose: "/images/demo-rose.png",
};
