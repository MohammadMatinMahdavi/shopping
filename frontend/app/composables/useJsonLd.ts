import { toValue, type MaybeRefOrGetter } from 'vue';

/**
 * Injects a single JSON-LD block per page. Values must come from real, visible page data.
 * Accepts a getter/ref so structured data stays in sync on client-side query navigation.
 * `<` is escaped to keep the JSON payload safe inside a <script> tag.
 */
export function useJsonLd(graph: MaybeRefOrGetter<Array<Record<string, unknown>>>, key?: string) {
  const initial = toValue(graph);
  const nodeKey =
    key ?? `jsonld-${initial.map((node) => String(node['@type'] ?? 'Node')).join('-')}`;
  useHead(() => {
    const nodes = toValue(graph);
    if (!nodes.length) return {};
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
    return {
      script: [
        {
          key: nodeKey,
          type: 'application/ld+json',
          innerHTML: json,
        },
      ],
    };
  });
}
