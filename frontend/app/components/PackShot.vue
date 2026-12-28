<script setup lang="ts">
import { computed, useId } from 'vue';
import { faNumber } from '../lib/format';
import { getPackConfig, splitName } from '../data/packs';
import FlavorIcon from './FlavorIcon.vue';

const props = defineProps<{
  slug?: string | null;
  name: string;
  weight?: number | null;
}>();

const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
const cfg = computed(() => getPackConfig(props.slug));
const lines = computed(() => splitName(props.name));
const weightLabel = computed(() =>
  typeof props.weight === 'number' && props.weight > 0 ? `${faNumber(props.weight)} گرم` : '',
);
const pillWidth = computed(() => Math.max(62, 24 + weightLabel.value.length * 6.2));
const sealLines = Array.from({ length: 13 }, (_, i) => 132 + i * 11.33);
const font = "Vazirmatn, 'Segoe UI', Tahoma, sans-serif";

function gid(key: string): string {
  return `${key}-${uid}`;
}
function grad(key: string): string {
  return `url(#${gid(key)})`;
}
</script>

<template>
  <svg
    viewBox="0 0 400 400"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    :aria-label="name"
    style="direction: rtl"
  >
    <defs>
      <linearGradient :id="gid('pg')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" :stop-color="cfg.from" />
        <stop offset="1" :stop-color="cfg.to" />
      </linearGradient>
      <linearGradient :id="gid('side')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity=".34" />
        <stop offset=".24" stop-color="#fff" stop-opacity="0" />
        <stop offset=".76" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity=".24" />
      </linearGradient>
      <linearGradient :id="gid('lid')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#f3f4f6" />
        <stop offset=".45" stop-color="#c3c8ce" />
        <stop offset="1" stop-color="#9aa1a9" />
      </linearGradient>
      <radialGradient :id="gid('shadow')" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#1e1814" stop-opacity=".3" />
        <stop offset=".55" stop-color="#1e1814" stop-opacity=".11" />
        <stop offset="1" stop-color="#1e1814" stop-opacity="0" />
      </radialGradient>
      <clipPath :id="gid('tubclip')">
        <path d="M116 178 H284 L257 336 Q254 350 240 350 H160 Q146 350 143 336 Z" />
      </clipPath>
    </defs>

    <!-- soft ground shadow -->
    <ellipse cx="200" cy="362" rx="130" ry="24" :fill="grad('shadow')" />

    <!-- ================================ POUCH ================================ -->
    <g v-if="cfg.kind === 'pouch'">
      <path
        d="M110 58 H290 Q296 58 297 66 L309 334 Q310 360 284 362 H116 Q90 360 91 334 L103 66 Q104 58 110 58 Z"
        :fill="grad('pg')"
      />
      <path
        d="M110 58 H290 Q296 58 297 66 L309 334 Q310 360 284 362 H116 Q90 360 91 334 L103 66 Q104 58 110 58 Z"
        :fill="grad('side')"
      />
      <!-- top seal -->
      <path d="M103 66 Q104 58 110 58 H290 Q296 58 297 66 L299 96 H101 Z" fill="#000" opacity=".13" />
      <rect x="184" y="72" width="32" height="7" rx="3.5" fill="#000" opacity=".28" />
      <line
        x1="108"
        y1="98"
        x2="292"
        y2="98"
        :stroke="cfg.ink"
        stroke-opacity=".32"
        stroke-width="2"
        stroke-dasharray="6 6"
        stroke-linecap="round"
      />
      <!-- bottom gusset hint -->
      <path d="M98 336 Q200 352 302 336" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="3" />
      <!-- glossy edge highlight -->
      <path
        d="M120 112 L112 312 Q112 336 128 342"
        fill="none"
        stroke="#fff"
        stroke-opacity=".24"
        stroke-width="10"
        stroke-linecap="round"
      />
      <!-- tiny sparkles -->
      <g :fill="cfg.ink" opacity=".28">
        <circle cx="126" cy="112" r="3" />
        <circle cx="276" cy="112" r="2.2" />
        <circle cx="122" cy="300" r="2" />
        <circle cx="281" cy="296" r="2.6" />
      </g>
      <!-- brand -->
      <text x="200" y="127" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="13" font-weight="800">
        پخش پرویز نیا
      </text>
      <circle cx="156" cy="122.5" r="2" :fill="cfg.ink" opacity=".55" />
      <circle cx="244" cy="122.5" r="2" :fill="cfg.ink" opacity=".55" />
      <!-- flavor badge -->
      <circle
        cx="200"
        cy="185"
        r="56"
        fill="none"
        :stroke="cfg.ink"
        stroke-opacity=".24"
        stroke-width="2"
        stroke-dasharray="3 7"
        stroke-linecap="round"
      />
      <circle cx="200" cy="185" r="47" :fill="cfg.badge" />
      <g transform="translate(200 185) scale(.9)">
        <FlavorIcon :icon="cfg.icon" />
      </g>
      <!-- product name -->
      <template v-if="lines.length > 1">
        <text x="200" y="263" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="24" font-weight="800">
          {{ lines[0] }}
        </text>
        <text x="200" y="291" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="24" font-weight="800">
          {{ lines[1] }}
        </text>
      </template>
      <text v-else x="200" y="277" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="25" font-weight="800">
        {{ lines[0] }}
      </text>
      <!-- weight pill -->
      <template v-if="weightLabel">
        <rect :x="200 - pillWidth / 2" y="306" :width="pillWidth" height="24" rx="12" :fill="cfg.soft" />
        <text x="200" y="322.5" text-anchor="middle" :fill="cfg.softInk" :font-family="font" font-size="12.5" font-weight="700">
          {{ weightLabel }}
        </text>
      </template>
    </g>

    <!-- ================================= BAR ================================= -->
    <g v-else-if="cfg.kind === 'bar'">
      <!-- crimped seals -->
      <rect x="122" y="62" width="156" height="46" rx="5" :fill="cfg.to" />
      <rect x="122" y="308" width="156" height="48" rx="5" :fill="cfg.to" />
      <g :stroke="cfg.ink" stroke-opacity=".22" stroke-width="2.4" stroke-linecap="round">
        <template v-for="x in sealLines" :key="`seal-${x}`">
          <line :x1="x" y1="69" :x2="x" y2="102" />
          <line :x1="x" y1="314" :x2="x" y2="348" />
        </template>
      </g>
      <!-- wrapper -->
      <rect x="104" y="94" width="192" height="230" rx="14" :fill="grad('pg')" />
      <rect x="104" y="94" width="192" height="230" rx="14" :fill="grad('side')" />
      <circle cx="270" cy="122" r="24" fill="#fff" opacity=".08" />
      <circle cx="130" cy="300" r="28" fill="#000" opacity=".08" />
      <path
        d="M113 112 Q110 124 110 138 L110 290"
        fill="none"
        stroke="#fff"
        stroke-opacity=".22"
        stroke-width="9"
        stroke-linecap="round"
      />
      <!-- brand -->
      <text x="200" y="126" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="13" font-weight="800">
        پخش پرویز نیا
      </text>
      <!-- badge -->
      <circle
        cx="200"
        cy="182"
        r="52"
        fill="none"
        :stroke="cfg.ink"
        stroke-opacity=".22"
        stroke-width="2"
        stroke-dasharray="3 7"
        stroke-linecap="round"
      />
      <circle cx="200" cy="182" r="44" :fill="cfg.badge" />
      <g transform="translate(200 182) scale(.84)">
        <FlavorIcon :icon="cfg.icon" />
      </g>
      <!-- name -->
      <template v-if="lines.length > 1">
        <text x="200" y="253" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="21" font-weight="800">
          {{ lines[0] }}
        </text>
        <text x="200" y="277" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="21" font-weight="800">
          {{ lines[1] }}
        </text>
      </template>
      <text v-else x="200" y="267" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="22" font-weight="800">
        {{ lines[0] }}
      </text>
      <!-- weight pill -->
      <template v-if="weightLabel">
        <rect :x="200 - pillWidth / 2" y="287" :width="pillWidth" height="22" rx="11" :fill="cfg.soft" />
        <text x="200" y="302.5" text-anchor="middle" :fill="cfg.softInk" :font-family="font" font-size="12" font-weight="700">
          {{ weightLabel }}
        </text>
      </template>
    </g>

    <!-- ================================= CAN ================================= -->
    <g v-else-if="cfg.kind === 'can'">
      <!-- body -->
      <path d="M144 98 V316 Q144 338 200 342 Q256 338 256 316 V98 Z" :fill="grad('pg')" />
      <path d="M144 98 V316 Q144 338 200 342 Q256 338 256 316 V98 Z" :fill="grad('side')" />
      <!-- label wave -->
      <path
        d="M144 292 Q170 278 200 290 T 256 288 V316 Q256 338 200 342 Q144 338 144 316 Z"
        :fill="cfg.badge"
        opacity=".92"
      />
      <!-- condensation -->
      <g fill="#fff" opacity=".5">
        <circle cx="172" cy="122" r="2.5" />
        <circle cx="236" cy="140" r="2" />
        <circle cx="180" cy="152" r="1.6" />
        <circle cx="232" cy="118" r="1.6" />
        <circle cx="164" cy="268" r="2" />
        <circle cx="242" cy="256" r="1.8" />
      </g>
      <!-- brand -->
      <text x="200" y="144" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="13" font-weight="800">
        پخش پرویز نیا
      </text>
      <!-- badge -->
      <circle
        cx="200"
        cy="190"
        r="42"
        fill="none"
        :stroke="cfg.ink"
        stroke-opacity=".2"
        stroke-width="2"
        stroke-dasharray="3 7"
        stroke-linecap="round"
      />
      <circle cx="200" cy="190" r="34" :fill="cfg.badge" />
      <g transform="translate(200 190) scale(.72)">
        <FlavorIcon :icon="cfg.icon" />
      </g>
      <!-- name -->
      <template v-if="lines.length > 1">
        <text x="200" y="247" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="21" font-weight="800">
          {{ lines[0] }}
        </text>
        <text x="200" y="271" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="21" font-weight="800">
          {{ lines[1] }}
        </text>
      </template>
      <text v-else x="200" y="262" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="22" font-weight="800">
        {{ lines[0] }}
      </text>
      <!-- weight pill on wave -->
      <template v-if="weightLabel">
        <rect :x="200 - pillWidth / 2" y="303" :width="pillWidth" height="22" rx="11" :fill="cfg.soft" />
        <text x="200" y="318.5" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="11.5" font-weight="700">
          {{ weightLabel }}
        </text>
      </template>
      <!-- lid -->
      <ellipse cx="200" cy="96" rx="57" ry="15" :fill="grad('lid')" />
      <ellipse cx="200" cy="97" rx="49" ry="11" fill="#aeb4bb" />
      <ellipse cx="200" cy="98" rx="44" ry="9" fill="#c9ced4" />
      <rect x="190" y="91" width="22" height="9" rx="4.5" fill="#8f969e" />
      <circle cx="200" cy="95.5" r="2.6" fill="#7c838b" />
      <path d="M150 97 Q200 108 250 97" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" />
    </g>

    <!-- ================================ BOTTLE ================================ -->
    <g v-else-if="cfg.kind === 'bottle'">
      <!-- cap -->
      <rect x="182" y="50" width="36" height="32" rx="8" fill="#5E1226" />
      <g stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-linecap="round">
        <line x1="190" y1="57" x2="190" y2="75" />
        <line x1="200" y1="57" x2="200" y2="75" />
        <line x1="210" y1="57" x2="210" y2="75" />
      </g>
      <rect x="182" y="76" width="36" height="8" rx="3" fill="#7A1B36" />
      <!-- bottle + juice -->
      <path
        d="M184 84 H216 V124 Q232 138 246 162 Q256 182 256 204 V328 Q256 346 238 348 H162 Q144 346 144 328 V204 Q144 182 154 162 Q168 138 184 124 Z"
        :fill="grad('pg')"
      />
      <path d="M184 84 H216 V124 Q210 130 200 131 Q190 130 184 124 Z" fill="#fff" opacity=".28" />
      <path
        d="M184 84 H216 V124 Q232 138 246 162 Q256 182 256 204 V328 Q256 346 238 348 H162 Q144 346 144 328 V204 Q144 182 154 162 Q168 138 184 124 Z"
        :fill="grad('side')"
      />
      <!-- glass highlights -->
      <path d="M158 208 V322" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="9" stroke-linecap="round" />
      <path d="M170 152 Q178 140 188 132" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round" />
      <!-- label -->
      <rect x="148" y="192" width="104" height="112" rx="14" fill="#FFF8EE" />
      <rect x="148" y="192" width="104" height="112" rx="14" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2" />
      <text x="200" y="212" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="11" font-weight="800">
        پخش پرویز نیا
      </text>
      <g transform="translate(200 236) scale(.54)">
        <FlavorIcon :icon="cfg.icon" />
      </g>
      <template v-if="lines.length > 1">
        <text x="200" y="276" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="14" font-weight="800">
          {{ lines[0] }}
        </text>
        <text x="200" y="293" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="14" font-weight="800">
          {{ lines[1] }}
        </text>
      </template>
      <text v-else x="200" y="286" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="15" font-weight="800">
        {{ lines[0] }}
      </text>
      <!-- weight pill below the label -->
      <template v-if="weightLabel">
        <rect :x="200 - pillWidth / 2" y="314" :width="pillWidth" height="22" rx="11" :fill="cfg.badge" />
        <text x="200" y="329.5" text-anchor="middle" :fill="cfg.softInk" :font-family="font" font-size="11.5" font-weight="700">
          {{ weightLabel }}
        </text>
      </template>
    </g>

    <!-- ================================= TUB ================================= -->
    <g v-else>
      <!-- floating popcorn -->
      <circle cx="94" cy="116" r="10" fill="#FFE9B0" stroke="#C9922B" stroke-width="2" />
      <circle cx="306" cy="96" r="12" fill="#FFD766" stroke="#C9922B" stroke-width="2" />
      <circle cx="286" cy="58" r="7" fill="#FFF1CF" stroke="#C9922B" stroke-width="1.8" />
      <circle cx="112" cy="70" r="6" fill="#FFD766" stroke="#C9922B" stroke-width="1.8" />
      <!-- popcorn mound -->
      <g stroke="#C9922B" stroke-width="2.4">
        <circle cx="146" cy="156" r="20" fill="#FFD766" />
        <circle cx="254" cy="156" r="20" fill="#FFE9B0" />
        <circle cx="176" cy="132" r="22" fill="#FFF1CF" />
        <circle cx="226" cy="130" r="22" fill="#FFD766" />
        <circle cx="130" cy="174" r="16" fill="#FFF1CF" />
        <circle cx="270" cy="174" r="16" fill="#FFD766" />
        <circle cx="200" cy="116" r="24" fill="#FFE9B0" />
        <circle cx="164" cy="168" r="18" fill="#FFE9B0" />
        <circle cx="236" cy="168" r="18" fill="#FFF1CF" />
        <circle cx="200" cy="152" r="22" fill="#FFD766" />
      </g>
      <g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round">
        <path d="M188 110 Q196 102 206 106" />
        <path d="M164 128 Q172 121 180 125" />
        <path d="M220 126 Q228 120 236 124" />
      </g>
      <g fill="none" stroke="#B5651D" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round">
        <path d="M150 150 Q162 144 172 152" />
        <path d="M210 148 Q224 140 238 150" />
        <path d="M184 162 Q200 154 214 164" />
      </g>
      <!-- striped tub -->
      <path d="M116 178 H284 L257 336 Q254 350 240 350 H160 Q146 350 143 336 Z" fill="#FFF6EA" />
      <g :clip-path="grad('tubclip')">
        <rect x="110" y="170" width="14" height="190" :fill="cfg.from" />
        <rect x="142" y="170" width="14" height="190" :fill="cfg.from" />
        <rect x="174" y="170" width="14" height="190" :fill="cfg.from" />
        <rect x="206" y="170" width="14" height="190" :fill="cfg.from" />
        <rect x="238" y="170" width="14" height="190" :fill="cfg.from" />
        <rect x="270" y="170" width="14" height="190" :fill="cfg.from" />
        <path d="M116 178 H284 L257 336 Q254 350 240 350 H160 Q146 350 143 336 Z" :fill="grad('side')" />
      </g>
      <!-- rim -->
      <ellipse cx="200" cy="178" rx="86" ry="17" fill="#FFF6EA" />
      <ellipse cx="200" cy="176" rx="76" ry="12" fill="#F3E3CE" />
      <path d="M126 183 Q200 203 274 183" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="4" />
      <!-- label plate -->
      <rect x="140" y="222" width="120" height="96" rx="18" fill="#FFF8EE" />
      <rect x="140" y="222" width="120" height="96" rx="18" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2" />
      <text x="200" y="243" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="11.5" font-weight="800">
        پخش پرویز نیا
      </text>
      <template v-if="lines.length > 1">
        <text x="200" y="268" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="18.5" font-weight="800">
          {{ lines[0] }}
        </text>
        <text x="200" y="289" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="18.5" font-weight="800">
          {{ lines[1] }}
        </text>
      </template>
      <text v-else x="200" y="280" text-anchor="middle" :fill="cfg.ink" :font-family="font" font-size="20" font-weight="800">
        {{ lines[0] }}
      </text>
      <text
        v-if="weightLabel"
        x="200"
        y="308"
        text-anchor="middle"
        :fill="cfg.ink"
        fill-opacity=".7"
        :font-family="font"
        font-size="10.5"
        font-weight="600"
      >
        {{ weightLabel }}
      </text>
    </g>
  </svg>
</template>
