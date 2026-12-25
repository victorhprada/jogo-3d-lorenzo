export interface Scene {
  /** Files in public/capa, made by capas/preparar-capa.py. */
  name: string;
  /** Where the hero stands, 0 to 1 from the left: narrow screens crop the picture around it. */
  focus: number;
}

/** The pictures of the animated cover, in order, for each hero. */
export const SCENES: Record<'carcara' | 'estrondo', Scene[]> = {
  carcara: [
    { name: 'voo', focus: 0.48 }, { name: 'dupla', focus: 0.3 }, { name: 'ataque', focus: 0.27 },
    { name: 'investida', focus: 0.31 }, { name: 'portal', focus: 0.38 },
  ],
  estrondo: [
    { name: 'bifrost', focus: 0.5 }, { name: 'trovao', focus: 0.44 }, { name: 'dupla', focus: 0.68 },
    { name: 'investida', focus: 0.68 }, { name: 'portal', focus: 0.6 },
  ],
};

/** Full HD, or 4K when `large`. */
export const picture = (name: string, large = false) => `/capa/${name}${large ? '-4k' : ''}.webp`;
export const depth = (name: string) => `/capa/${name}-profundidade.webp`;
