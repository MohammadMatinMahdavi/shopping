<script setup lang="ts">
import type { IconKey } from '../data/packs';

defineProps<{ icon: IconKey }>();
</script>

<template>
  <!-- Classic salted chips -->
  <g v-if="icon === 'chips'">
    <g transform="rotate(-16)">
      <path
        d="M-30 2 C-28 -14 -10 -23 9 -19 C25 -16 36 -6 32 6 C28 20 8 24 -8 20 C-19 17 -30 11 -30 2 Z"
        fill="#FFE6A0"
        stroke="#B77A12"
        stroke-width="2.6"
        stroke-linejoin="round"
      />
      <path d="M-20 -3 C-10 -12 8 -14 23 -6" stroke="#E3AE3F" stroke-width="2.4" fill="none" stroke-linecap="round" />
      <path d="M-22 8 C-10 2 8 2 25 10" stroke="#E3AE3F" stroke-width="2.4" fill="none" stroke-linecap="round" />
    </g>
    <g transform="translate(8 10) rotate(18)">
      <path
        d="M-27 2 C-23 -12 -7 -19 10 -15 C24 -12 32 -4 28 8 C24 20 6 22 -8 18 C-17 15 -27 10 -27 2 Z"
        fill="#FFD766"
        stroke="#B77A12"
        stroke-width="2.6"
        stroke-linejoin="round"
      />
      <path d="M-17 0 C-7 -8 9 -8 21 -2" stroke="#D69A26" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <path d="M-17 9 C-7 4 9 4 21 10" stroke="#D69A26" stroke-width="2.2" fill="none" stroke-linecap="round" />
    </g>
    <circle cx="-12" cy="-15" r="2.4" fill="#fff" opacity=".95" />
    <circle cx="18" cy="-17" r="2" fill="#fff" opacity=".95" />
    <circle cx="14" cy="24" r="1.8" fill="#fff" opacity=".8" />
  </g>

  <!-- Salt & vinegar chips -->
  <g v-else-if="icon === 'chips-vinegar'">
    <g transform="translate(-9 9) scale(.82)">
      <g transform="rotate(-16)">
        <path
          d="M-30 2 C-28 -14 -10 -23 9 -19 C25 -16 36 -6 32 6 C28 20 8 24 -8 20 C-19 17 -30 11 -30 2 Z"
          fill="#FFE6A0"
          stroke="#B77A12"
          stroke-width="3"
          stroke-linejoin="round"
        />
        <path d="M-20 -3 C-10 -12 8 -14 23 -6" stroke="#E3AE3F" stroke-width="2.8" fill="none" stroke-linecap="round" />
        <path d="M-22 8 C-10 2 8 2 25 10" stroke="#E3AE3F" stroke-width="2.8" fill="none" stroke-linecap="round" />
      </g>
      <g transform="translate(8 10) rotate(18)">
        <path
          d="M-27 2 C-23 -12 -7 -19 10 -15 C24 -12 32 -4 28 8 C24 20 6 22 -8 18 C-17 15 -27 10 -27 2 Z"
          fill="#FFD766"
          stroke="#B77A12"
          stroke-width="3"
          stroke-linejoin="round"
        />
        <path d="M-17 0 C-7 -8 9 -8 21 -2" stroke="#D69A26" stroke-width="2.6" fill="none" stroke-linecap="round" />
        <path d="M-17 9 C-7 4 9 4 21 10" stroke="#D69A26" stroke-width="2.6" fill="none" stroke-linecap="round" />
      </g>
    </g>
    <g transform="translate(5 -5)">
      <path
        d="M27 -30 C19 -18 15 -12 15 -6 A12 12 0 0 0 39 -6 C39 -12 35 -18 27 -30 Z"
        fill="#17A8A2"
        stroke="#0A6B68"
        stroke-width="2.4"
        stroke-linejoin="round"
      />
      <path d="M21 -6 A6 6 0 0 0 27 0" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7" />
    </g>
    <rect x="-34" y="-30" width="6" height="6" rx="1.2" transform="rotate(20 -31 -27)" fill="#fff" opacity=".95" />
    <rect x="-24" y="-38" width="5" height="5" rx="1" transform="rotate(-15 -22 -36)" fill="#fff" opacity=".75" />
  </g>

  <!-- Cheese puffs -->
  <g v-else-if="icon === 'cheese'">
    <g transform="translate(-5 -5)">
      <path
        d="M-32 14 L2 -24 Q6 -28 12 -25 L34 -11 Q38 -8 34 0 L22 16 Z"
        fill="#FFC83D"
        stroke="#B9700A"
        stroke-width="2.8"
        stroke-linejoin="round"
      />
      <path
        d="M2 -24 L10 -12 L34 -11"
        stroke="#D99312"
        stroke-width="2.4"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        opacity=".8"
      />
      <circle cx="-15" cy="3" r="4.6" fill="#E08A00" opacity=".85" />
      <circle cx="4" cy="5" r="3.2" fill="#E08A00" opacity=".85" />
      <circle cx="16" cy="-2" r="4.2" fill="#E08A00" opacity=".85" />
      <circle cx="-2" cy="-9" r="2.6" fill="#E08A00" opacity=".7" />
      <circle cx="18" cy="8" r="2.2" fill="#E08A00" opacity=".8" />
    </g>
    <circle cx="29" cy="24" r="9" fill="#FF9A2E" stroke="#C85E05" stroke-width="2.4" />
    <circle cx="25" cy="21" r="2.2" fill="#FFD08A" />
    <circle cx="12" cy="30" r="6" fill="#FFB24D" stroke="#C85E05" stroke-width="2.2" />
  </g>

  <!-- Dark chocolate -->
  <g v-else-if="icon === 'dark-chocolate'">
    <g transform="rotate(-14)">
      <rect x="-32" y="-26" width="36" height="36" rx="7" fill="#3A1F12" stroke="#2A150B" stroke-width="2" />
      <path d="M-32 -8 H4 M-14 -26 V10" stroke="#E9B949" stroke-width="2.2" opacity=".85" />
      <path d="M-29 -23 H-23" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".35" />
    </g>
    <g transform="translate(8 8) rotate(10)">
      <rect x="-24" y="-20" width="40" height="40" rx="8" fill="#5A3320" stroke="#2A150B" stroke-width="2.2" />
      <path d="M-24 0 H16 M-4 -20 V20" stroke="#E9B949" stroke-width="2.2" opacity=".85" />
      <path d="M-20 -16 H-12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".3" />
    </g>
  </g>

  <!-- Hazelnut milk chocolate -->
  <g v-else-if="icon === 'hazelnut'">
    <path
      d="M-26 -19 Q-15 -34 2 -30 Q-4 -18 -19 -15 Z"
      fill="#6FA35A"
      stroke="#4C7A3C"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <g transform="translate(-10 5)">
      <circle cx="0" cy="0" r="22" fill="#C98A4B" stroke="#8A5625" stroke-width="2.6" />
      <circle cx="1" cy="2" r="14" fill="#F3D9A8" stroke="#C99A63" stroke-width="1.8" />
      <path d="M-18 -11 Q-10 -22 0 -22" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".35" />
    </g>
    <g transform="translate(22 17) rotate(-12)">
      <rect x="-16" y="-13" width="32" height="26" rx="6" fill="#7B4A2A" stroke="#4E2C16" stroke-width="2.2" />
      <path d="M-16 -1 H16" stroke="#5E361D" stroke-width="2" opacity=".7" />
      <circle cx="0" cy="-1" r="6" fill="#E9C48F" stroke="#B98A52" stroke-width="1.6" />
    </g>
  </g>

  <!-- Chocolate wafer -->
  <g v-else-if="icon === 'wafer'">
    <g transform="rotate(-10)">
      <rect x="-30" y="-26" width="60" height="15" rx="4.5" fill="#F3D7A6" stroke="#B9854A" stroke-width="2.2" />
      <rect x="-30" y="-11" width="60" height="6" fill="#6B3A1F" />
      <rect x="-30" y="-5" width="60" height="15" rx="4.5" fill="#F8E3BC" stroke="#B9854A" stroke-width="2.2" />
      <rect x="-30" y="10" width="60" height="6" fill="#6B3A1F" />
      <rect x="-30" y="16" width="60" height="15" rx="4.5" fill="#F3D7A6" stroke="#B9854A" stroke-width="2.2" />
      <path
        d="M-20 -18.5 V-11 M-8 -18.5 V-11 M4 -18.5 V-11 M16 -18.5 V-11 M-20 2.5 V10 M-8 2.5 V10 M4 2.5 V10 M16 2.5 V10 M-20 23.5 V31 M-8 23.5 V31 M4 23.5 V31 M16 23.5 V31"
        stroke="#C99B5E"
        stroke-width="1.8"
        stroke-linecap="round"
        opacity=".8"
      />
    </g>
  </g>

  <!-- Mixed nuts -->
  <g v-else-if="icon === 'nuts'">
    <g transform="translate(-13 5) rotate(-20)">
      <path
        d="M0 -26 C14 -26 20 -10 18 4 C16 18 6 26 -2 26 C-12 26 -20 16 -20 2 C-20 -12 -12 -26 0 -26 Z"
        fill="#D99A5B"
        stroke="#9C642F"
        stroke-width="2.4"
      />
      <path
        d="M-6 -14 C-10 -4 -10 8 -4 16 M5 -14 C1 -4 1 8 7 16"
        stroke="#9C642F"
        stroke-width="1.8"
        fill="none"
        stroke-linecap="round"
        opacity=".65"
      />
    </g>
    <g transform="translate(21 -15) rotate(-32)">
      <ellipse cx="0" cy="0" rx="17" ry="10" fill="#C9D98A" stroke="#7C9142" stroke-width="2.3" />
      <path d="M-12 0 C-4 -5 4 -5 12 0" stroke="#8FA552" stroke-width="2" fill="none" stroke-linecap="round" />
    </g>
    <g transform="translate(18 21) rotate(12)">
      <path
        d="M-16 4 C-14 -10 -2 -16 12 -12 C20 -10 22 -2 18 4 C12 -2 2 0 0 8 C-2 14 0 18 6 20 C0 24 -10 20 -14 12 C-16 9 -16 6 -16 4 Z"
        fill="#F3DDB0"
        stroke="#B99660"
        stroke-width="2.3"
        stroke-linejoin="round"
      />
    </g>
  </g>

  <!-- Salted peanuts -->
  <g v-else-if="icon === 'peanut'">
    <g transform="rotate(-32)">
      <ellipse cx="-13" cy="0" rx="17" ry="14" fill="#E3B375" stroke="#A0692E" stroke-width="2.6" />
      <ellipse cx="13" cy="0" rx="17" ry="14" fill="#E3B375" stroke="#A0692E" stroke-width="2.6" />
      <path d="M-6 -9 Q0 0 -6 9 M6 -9 Q0 0 6 9" stroke="#A0692E" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6" />
      <path d="M-25 -7 Q-21 -11 -16 -11 M-22 5 Q-18 8 -13 8" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".35" />
      <path d="M9 -11 Q14 -12 18 -10 M8 9 Q13 10 18 7" stroke="#A0692E" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".45" />
    </g>
  </g>

  <!-- Orange soda slice -->
  <g v-else-if="icon === 'orange-slice'">
    <circle cx="0" cy="0" r="31" fill="#FFB13B" stroke="#D97B0B" stroke-width="2.6" />
    <circle cx="0" cy="0" r="25" fill="#FFF3D6" />
    <circle cx="0" cy="0" r="22" fill="#FFC24A" />
    <g stroke="#FFF3D6" stroke-width="3" stroke-linecap="round">
      <path d="M0 0 L0 -22" />
      <path d="M0 0 L15.6 -15.6" />
      <path d="M0 0 L22 0" />
      <path d="M0 0 L15.6 15.6" />
      <path d="M0 0 L0 22" />
      <path d="M0 0 L-15.6 15.6" />
      <path d="M0 0 L-22 0" />
      <path d="M0 0 L-15.6 -15.6" />
    </g>
    <circle cx="0" cy="0" r="4.5" fill="#FFF3D6" />
    <path d="M-22 -18 A28 28 0 0 1 -6 -27" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".5" />
  </g>

  <!-- Pomegranate -->
  <g v-else-if="icon === 'pomegranate'">
    <path
      d="M-10 -16 L-14 -30 L-5 -24 L0 -33 L5 -24 L14 -30 L10 -16 Z"
      fill="#A3163F"
      stroke="#7C0F33"
      stroke-width="2.2"
      stroke-linejoin="round"
    />
    <circle cx="0" cy="6" r="23" fill="#C21E4F" stroke="#7C0F33" stroke-width="2.4" />
    <path d="M10 -20 Q22 -34 32 -26 Q24 -15 12 -18 Z" fill="#5FA35B" stroke="#3D7A3A" stroke-width="2" stroke-linejoin="round" />
    <g fill="#FF9AB5" opacity=".8">
      <circle cx="-8" cy="2" r="3" />
      <circle cx="2" cy="10" r="3" />
      <circle cx="-4" cy="16" r="3" />
      <circle cx="10" cy="0" r="3" />
      <circle cx="8" cy="16" r="2.6" />
    </g>
    <path d="M-18 4 Q-16 -6 -8 -10" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".4" />
  </g>

  <!-- Popcorn -->
  <g v-else-if="icon === 'popcorn'">
    <circle cx="-12" cy="6" r="15" fill="#FFE9B0" stroke="#C9922B" stroke-width="2.4" />
    <circle cx="12" cy="6" r="15" fill="#FFD766" stroke="#C9922B" stroke-width="2.4" />
    <circle cx="0" cy="-10" r="16" fill="#FFF1CF" stroke="#C9922B" stroke-width="2.4" />
    <path d="M-10 -14 Q-2 -20 6 -15" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8" />
    <path d="M-22 2 Q-16 -4 -10 2" stroke="#C9922B" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".5" />
    <path d="M2 2 Q8 -4 14 2" stroke="#C9922B" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".5" />
  </g>

  <!-- Plum (lavashak) -->
  <g v-else>
    <path d="M4 -18 Q6 -26 0 -30" stroke="#5A3A1E" stroke-width="3" stroke-linecap="round" fill="none" />
    <path d="M8 -20 Q18 -34 32 -28 Q26 -14 10 -17 Z" fill="#6FA35A" stroke="#4C7A3C" stroke-width="2" stroke-linejoin="round" />
    <circle cx="0" cy="6" r="23" fill="#8E3B86" stroke="#5A2054" stroke-width="2.4" />
    <path d="M3 -16 Q-7 6 3 28" stroke="#5A2054" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55" />
    <ellipse cx="-9" cy="-3" rx="5" ry="9" transform="rotate(24 -9 -3)" fill="#fff" opacity=".3" />
  </g>
</template>
