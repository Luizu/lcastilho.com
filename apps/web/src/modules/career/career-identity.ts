// Preserve the public fragments even if career entries move or get renamed.
const careerAnchors = {
  stefanini: "career-1",
  pecege: "career-2",
  funderpro: "career-3",
  prte: "career-4",
  tastefy: "career-5",
} as const;

export type CareerId = keyof typeof careerAnchors;

export function getCareerAnchor(id: CareerId): (typeof careerAnchors)[CareerId] {
  return careerAnchors[id];
}
