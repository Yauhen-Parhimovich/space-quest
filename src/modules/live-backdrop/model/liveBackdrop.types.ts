/** Сдвиг или смещение по двум осям: в долях кадра или в пикселях — по месту. */
export type LiveVector = { x: number; y: number };

/** Пиксель маски слоёв: каналы 0…255 (R — глубина дальнего плана, G — ближний, B — средний). */
export type MaskPixel = { r: number; g: number; b: number };

/**
 * Маска слоёв, прочитанная на CPU один раз при загрузке: по ней метки HUD узнают свой план.
 * `data` — RGBA построчно, как в `ImageData`.
 */
export type LayerMask = { width: number; height: number; data: ArrayLike<number> };

/** Глубина плана точки кадра (доли `u`, `v`) относительно точки покоя. */
export type PlaneLookup = (u: number, v: number) => number;
