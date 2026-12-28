import { computed, toValue, type MaybeRefOrGetter } from 'vue';

type SeoValue<T> = MaybeRefOrGetter<T>;

export interface PageSeoInput {
  /** Page title without the brand suffix (usePageSeo appends «| پخش پرویز نیا»). */
  title: SeoValue<string>;
  description: SeoValue<string>;
  /** Canonical path beginning with «/». Must already be URL-encoded. */
  path: SeoValue<string>;
  /** Absolute or path-based share image. */
  image?: SeoValue<string | null | undefined>;
  type?: SeoValue<'website' | 'article' | 'product'>;
  /** Robots directive; defaults to «index, follow» (or noindex when a search query is present). */
  robots?: SeoValue<string | undefined>;
}

/**
 * Central on-page SEO helper: title, description, canonical, Open Graph, Twitter and robots.
 * Accepts plain values, refs or getters, and writes a single reactive `<head>` entry so client-side
 * query changes (sort / pagination) keep canonical, robots and titles in sync after navigation.
 */
export function usePageSeo(input: PageSeoInput) {
  const config = useRuntimeConfig();
  const route = useRoute();
  const siteUrl = String(config.public.siteUrl || '').replace(/\/+$/, '');

  const resolved = computed(() => {
    const title = toValue(input.title);
    const description = toValue(input.description);
    const path = toValue(input.path);
    const type = toValue(input.type) ?? 'website';
    const rawImage = toValue(input.image);
    const canonical = /^https?:\/\//i.test(path)
      ? path
      : `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
    // Internal search queries never become indexable, even if a future UI puts them in the URL.
    const hasSearchQuery = route.query.q !== undefined || route.query.search !== undefined;
    const robots = toValue(input.robots) ?? (hasSearchQuery ? 'noindex, follow' : 'index, follow');
    const pageTitle = `${title} | پخش پرویز نیا`;
    const fallbackImage = '/media/brand/logo.jpg';
    const chosenImage = rawImage || fallbackImage;
    const image = /^https?:\/\//i.test(chosenImage)
      ? chosenImage
      : `${siteUrl}${chosenImage.startsWith('/') ? chosenImage : `/${chosenImage}`}`;
    return { description, type, canonical, robots, pageTitle, image };
  });

  useHead(() => {
    const seo = resolved.value;
    return {
      title: seo.pageTitle,
      meta: [
        { name: 'description', content: seo.description },
        { name: 'robots', content: seo.robots },
        { property: 'og:title', content: seo.pageTitle },
        { property: 'og:description', content: seo.description },
        { property: 'og:url', content: seo.canonical },
        { property: 'og:type', content: seo.type === 'product' ? 'website' : seo.type },
        { property: 'og:site_name', content: 'پخش پرویز نیا' },
        { property: 'og:locale', content: 'fa_IR' },
        ...(seo.image
          ? [
              { property: 'og:image', content: seo.image },
              { property: 'og:image:alt', content: seo.pageTitle },
            ]
          : []),
        { name: 'twitter:card', content: seo.image ? 'summary_large_image' : 'summary' },
        { name: 'twitter:title', content: seo.pageTitle },
        { name: 'twitter:description', content: seo.description },
        ...(seo.image ? [{ name: 'twitter:image', content: seo.image }] : []),
      ],
      link: [{ rel: 'canonical', href: seo.canonical }],
    };
  });

  return {
    canonical: computed(() => resolved.value.canonical),
    siteUrl,
    image: computed(() => resolved.value.image),
    robots: computed(() => resolved.value.robots),
  };
}
