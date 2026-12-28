<script setup lang="ts">
import StorefrontView from '~/views/StorefrontView.vue';
import { itemListSchema } from '~/lib/schema';

const config = useRuntimeConfig();
const siteUrl = String(config.public.siteUrl || '');
const { products } = await useCatalog();

usePageSeo({
  title: 'فروشگاه آنلاین تنقلات، چیپس، شکلات و آجیل',
  description:
    'خرید آنلاین چیپس، پفک، شکلات، آجیل و نوشیدنی از پخش پرویز نیا؛ قیمت شفاف، پرداخت امن با زرین‌پال و ارسال به سراسر کشور.',
  path: '/',
  type: 'website',
});

const list = products.value;
if (list.length > 0) {
  useJsonLd(
    [
      itemListSchema(list, {
        siteUrl,
        name: 'محصولات پخش پرویز نیا',
        description: 'لیست محصولات نمایش‌داده‌شده در صفحهٔ اصلی پخش پرویز نیا',
        listId: '/',
      }),
    ],
    'jsonld-home-list',
  );
}
</script>

<template>
  <StorefrontView />
</template>
