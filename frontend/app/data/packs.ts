/** Soft gradient backdrops behind real product photos, tuned per product (light, warm tones). */
const PACK_BACKGROUNDS: Record<string, { from: string; to: string }> = {
  'bani-pof-cheese-puffs': { from: '#fff4e2', to: '#ffd9a8' },
  'banipof-popcorn': { from: '#fff7e0', to: '#ffe3a3' },
  'indian-puffs': { from: '#fff6e8', to: '#ffdcb0' },
  'ketchup-stick': { from: '#fff0e6', to: '#ffc9ad' },
  'crunchy-snack': { from: '#fff3e4', to: '#ffd0a6' },
  'colorful-snack': { from: '#fff5e0', to: '#ffe2b5' },
  'raw-pellet': { from: '#f3f6ef', to: '#d8e6cf' },
  'traditional-chips': { from: '#fff6df', to: '#ffe0a6' },
  'oraman-chips': { from: '#fff2e4', to: '#ffd3ae' },
  'namnam-chips': { from: '#fff7e3', to: '#ffdf9f' },
  'french-fries': { from: '#fff8e6', to: '#ffe5a8' },
  'french-fries-900': { from: '#fff6e0', to: '#ffe0a0' },
  'organic-puffs': { from: '#f6f4e6', to: '#e6dcb8' },
  'wooden-bugles': { from: '#fff1e2', to: '#ffd2a2' },
  'gaggle-bugles': { from: '#fff1e0', to: '#ffd0aa' },
  'coated-peanuts': { from: '#fff5e3', to: '#ffdca8' },
  'choco-stick': { from: '#f7e9e4', to: '#e5c3b3' },
  'choco-pillow': { from: '#f5eff7', to: '#ddcbe8' },
  'choco-pop': { from: '#fdeaf0', to: '#f6c6d4' },
  'choco-roll': { from: '#f5efe4', to: '#e0ccb0' },
  'colorful-cereal': { from: '#f3f1ff', to: '#d9d2ff' },
  'sweet-wheat': { from: '#fff8e6', to: '#f2dfb0' },
  'bai-biscuits': { from: '#f7eee4', to: '#e2c9b0' },
  'fruity-wafer': { from: '#fff4e8', to: '#ffd8b5' },
};

const FALLBACK_BACKGROUND = { from: '#fbf3e8', to: '#f0dcc4' };

export function getPackBackground(slug: string | null | undefined): { from: string; to: string } {
  return (slug && PACK_BACKGROUNDS[slug]) || FALLBACK_BACKGROUND;
}
