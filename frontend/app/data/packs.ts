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
  /** Deep tinted gradient used behind the pack in product cards */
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
  bgFrom: '#33241c',
  bgTo: '#1a1310',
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
    bgFrom: '#3a2c14',
    bgTo: '#1b140d',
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
    bgFrom: '#0f3331',
    bgTo: '#101b1a',
  },
  'chips-paprika': {
    kind: 'pouch',
    icon: 'chips',
    from: '#F0603E',
    to: '#B82A14',
    ink: '#FFF4EA',
    soft: '#FFF4EA',
    softInk: '#A32611',
    badge: '#FFF0E0',
    bgFrom: '#3a1a12',
    bgTo: '#1a100d',
  },
  'chips-cheese': {
    kind: 'pouch',
    icon: 'chips',
    from: '#FFB84A',
    to: '#D97A0E',
    ink: '#43230A',
    soft: '#43230A',
    softInk: '#FFE9C4',
    badge: '#FFF0D0',
    bgFrom: '#39280f',
    bgTo: '#1a130c',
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
    bgFrom: '#3a2313',
    bgTo: '#1b120c',
  },
  'puffs-salt': {
    kind: 'pouch',
    icon: 'cheese',
    from: '#5B8FB9',
    to: '#2C4F70',
    ink: '#F5FAFF',
    soft: '#F5FAFF',
    softInk: '#294A69',
    badge: '#F2F8FF',
    bgFrom: '#172733',
    bgTo: '#0f1418',
  },
  'puffs-ketchup': {
    kind: 'pouch',
    icon: 'cheese',
    from: '#EF5A45',
    to: '#B32B20',
    ink: '#FFF4EE',
    soft: '#FFF4EE',
    softInk: '#9E2419',
    badge: '#FFF0E8',
    bgFrom: '#3a1a15',
    bgTo: '#1a100e',
  },
  'puffs-chili': {
    kind: 'pouch',
    icon: 'cheese',
    from: '#D93A2B',
    to: '#7D150F',
    ink: '#FFEFE8',
    soft: '#FFEFE8',
    softInk: '#6E110B',
    badge: '#FFE7DF',
    bgFrom: '#351312',
    bgTo: '#180d0d',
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
    bgFrom: '#2a1d15',
    bgTo: '#170f0b',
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
    bgFrom: '#331815',
    bgTo: '#180e0d',
  },
  wafer: {
    kind: 'bar',
    icon: 'wafer',
    from: '#E7A99F',
    to: '#C77A6E',
    ink: '#4E2A1B',
    soft: '#4E2A1B',
    softInk: '#FFE9E4',
    badge: '#FFF7F1',
    bgFrom: '#32201d',
    bgTo: '#18110f',
  },
  'mixed-nuts': {
    kind: 'pouch',
    icon: 'nuts',
    from: '#4E8A66',
    to: '#234B35',
    ink: '#F8F0DC',
    soft: '#F8F0DC',
    softInk: '#234B35',
    badge: '#F3E7CF',
    bgFrom: '#16281e',
    bgTo: '#0f1512',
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
    bgFrom: '#331c14',
    bgTo: '#18100c',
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
    bgFrom: '#35250f',
    bgTo: '#1a120b',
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
    bgFrom: '#32141d',
    bgTo: '#170d11',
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
    bgFrom: '#361a17',
    bgTo: '#180e0d',
  },
  lavashak: {
    kind: 'pouch',
    icon: 'plum',
    from: '#9B4A91',
    to: '#5A2153',
    ink: '#FFEAF5',
    soft: '#FFEAF5',
    softInk: '#5A2153',
    badge: '#FFE3F1',
    bgFrom: '#29162a',
    bgTo: '#140d15',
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
