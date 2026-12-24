export type PackKind = 'pouch' | 'bar' | 'can' | 'bottle' | 'tub';

export type IconKey =
  | 'chips'
  | 'chips-vinegar'
  | 'cheese'
  | 'dark-chocolate'
  | 'hazelnut'
  | 'wafer'
  | 'nuts'
  | 'peanut'
  | 'orange-slice'
  | 'pomegranate'
  | 'popcorn'
  | 'plum';

export interface PackCfg {
  kind: PackKind;
  icon: IconKey;
  /** Packaging gradient start / end */
  from: string;
  to: string;
  /** Main text + line-art color on the packaging */
  ink: string;
  /** Pill / secondary surface on the packaging */
  soft: string;
  softInk: string;
  /** Circle behind the flavor illustration */
  badge: string;
  /** Pastel gradient used behind the pack in product cards */
  bgFrom: string;
  bgTo: string;
}

export const FALLBACK_PACK: PackCfg = {
  kind: 'pouch',
  icon: 'chips',
  from: '#FF8A4C',
  to: '#DA451A',
  ink: '#FFF6EA',
  soft: '#FFF6EA',
  softInk: '#B63513',
  badge: '#FFF3E4',
  bgFrom: '#F4EBDD',
  bgTo: '#EADBC5',
};

export const PACKS: Record<string, PackCfg> = {
  'chips-salt': {
    kind: 'pouch',
    icon: 'chips',
    from: '#FFD24D',
    to: '#F2A007',
    ink: '#4A2606',
    soft: '#4A2606',
    softInk: '#FFF3D6',
    badge: '#5E340C',
    bgFrom: '#FFF4D8',
    bgTo: '#FFE0A0',
  },
  'chips-vinegar': {
    kind: 'pouch',
    icon: 'chips-vinegar',
    from: '#1FB5AE',
    to: '#0A7C78',
    ink: '#F4FFFD',
    soft: '#F4FFFD',
    softInk: '#0A6B68',
    badge: '#FFF8E7',
    bgFrom: '#DDF6F2',
    bgTo: '#B2E8E1',
  },
  'cheese-puffs': {
    kind: 'pouch',
    icon: 'cheese',
    from: '#FF9A3D',
    to: '#EE5F0C',
    ink: '#FFF8EE',
    soft: '#FFF8EE',
    softInk: '#C24A05',
    badge: '#FFF3DD',
    bgFrom: '#FFEAD4',
    bgTo: '#FFD0A4',
  },
  'dark-chocolate': {
    kind: 'bar',
    icon: 'dark-chocolate',
    from: '#4A2B1B',
    to: '#24130B',
    ink: '#F4D88A',
    soft: '#E9B949',
    softInk: '#3A1F12',
    badge: '#E9B949',
    bgFrom: '#F2E6DC',
    bgTo: '#DFC8B6',
  },
  'milk-chocolate': {
    kind: 'bar',
    icon: 'hazelnut',
    from: '#D94A3D',
    to: '#B22C23',
    ink: '#FFF4E4',
    soft: '#FFF4E4',
    softInk: '#9E241C',
    badge: '#FFF1DE',
    bgFrom: '#FBE4E1',
    bgTo: '#F4C2BC',
  },
  wafer: {
    kind: 'bar',
    icon: 'wafer',
    from: '#F8C3BC',
    to: '#EE9A91',
    ink: '#4E2A1B',
    soft: '#4E2A1B',
    softInk: '#FFE9E4',
    badge: '#FFF7F1',
    bgFrom: '#FDE8E4',
    bgTo: '#F8CEC8',
  },
  'mixed-nuts': {
    kind: 'pouch',
    icon: 'nuts',
    from: '#356B4E',
    to: '#1D4430',
    ink: '#F8F0DC',
    soft: '#F8F0DC',
    softInk: '#234B35',
    badge: '#F3E7CF',
    bgFrom: '#E4F0E2',
    bgTo: '#C4DDC5',
  },
  peanuts: {
    kind: 'pouch',
    icon: 'peanut',
    from: '#D05A36',
    to: '#A3381D',
    ink: '#FFF3E2',
    soft: '#FFF3E2',
    softInk: '#8F2F17',
    badge: '#FFEBD6',
    bgFrom: '#FCE4D8',
    bgTo: '#F5C2AA',
  },
  'orange-soda': {
    kind: 'can',
    icon: 'orange-slice',
    from: '#FFB13B',
    to: '#F26A0A',
    ink: '#5A2606',
    soft: '#FFF6E6',
    softInk: '#C25405',
    badge: '#FFF6E6',
    bgFrom: '#FFEBCB',
    bgTo: '#FFD18B',
  },
  'pomegranate-juice': {
    kind: 'bottle',
    icon: 'pomegranate',
    from: '#D42A55',
    to: '#8C1236',
    ink: '#6E1630',
    soft: '#F6DCE4',
    softInk: '#6E1630',
    badge: '#FFF3E6',
    bgFrom: '#FADDE4',
    bgTo: '#F2B5C3',
  },
  popcorn: {
    kind: 'tub',
    icon: 'popcorn',
    from: '#F0685A',
    to: '#D5473C',
    ink: '#4A1F1A',
    soft: '#FFF6EC',
    softInk: '#B93A30',
    badge: '#FFF6EC',
    bgFrom: '#FFE9E3',
    bgTo: '#FFC7BA',
  },
  lavashak: {
    kind: 'pouch',
    icon: 'plum',
    from: '#84387A',
    to: '#55204F',
    ink: '#FFEAF5',
    soft: '#FFEAF5',
    softInk: '#5A2153',
    badge: '#FFE3F1',
    bgFrom: '#F0E1EF',
    bgTo: '#DABBD8',
  },
};

export function getPackConfig(slug: string | null | undefined): PackCfg {
  return (slug && PACKS[slug]) || FALLBACK_PACK;
}

export function getPackBackground(slug: string | null | undefined): { from: string; to: string } {
  const cfg = getPackConfig(slug);
  return { from: cfg.bgFrom, to: cfg.bgTo };
}

/** Splits a product name into at most two visually balanced lines for the pack label. */
export function splitName(name: string): string[] {
  const words = name.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length <= 1) return words.length ? words : [name];
  let bestIndex = 1;
  let bestDiff = Number.POSITIVE_INFINITY;
  for (let i = 1; i < words.length; i += 1) {
    const first = words.slice(0, i).join(' ').length;
    const second = words.slice(i).join(' ').length;
    const diff = Math.abs(first - second);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIndex = i;
    }
  }
  return [words.slice(0, bestIndex).join(' '), words.slice(bestIndex).join(' ')];
}
