import {
  escapeXml,
  feedProductImage,
  feedProductUrl,
  fetchFeedProducts,
  publicSiteUrl,
  xmlResponse,
} from '~~/server/utils/feeds';

/**
 * Google Merchant Center / free listings RSS 2.0 feed — ready to submit once real product
 * photos exist. Items without a real uploaded photo are skipped because Merchant Center
 * requires a valid image_link; built-in inline art cannot serve as one.
 * Prices are converted from Toman to Rial (×10) to match Offer schema and payment amounts.
 */
export default defineEventHandler(async (event) => {
  const siteUrl = publicSiteUrl();
  const products = await fetchFeedProducts();

  const items = products
    .map((product) => {
      const image = feedProductImage(siteUrl, product);
      if (!image) return null;
      const link = feedProductUrl(siteUrl, product);
      const priceRial = Math.round(product.price * 10);
      const saleRial = Math.round(product.effective_price * 10);
      const onSale = product.discount_percent > 0 && saleRial < priceRial;
      const description = (product.description ?? '').replace(/\s+/g, ' ').trim() || product.name;
      const title = product.category ? `${product.name} | ${product.category}` : product.name;

      const lines = [
        '    <title>' + escapeXml(title) + '</title>',
        '    <link>' + escapeXml(link) + '</link>',
        '    <description>' + escapeXml(description.slice(0, 5000)) + '</description>',
        '    <g:id>' + product.id + '</g:id>',
        '    <g:title>' + escapeXml(product.name) + '</g:title>',
        '    <g:description>' + escapeXml(description.slice(0, 5000)) + '</g:description>',
        '    <g:link>' + escapeXml(link) + '</g:link>',
        '    <g:image_link>' + escapeXml(image) + '</g:image_link>',
        '    <g:availability>' + (product.stock > 0 ? 'in_stock' : 'out_of_stock') + '</g:availability>',
        '    <g:price>' + priceRial + ' IRR</g:price>',
        ...(onSale ? ['    <g:sale_price>' + saleRial + ' IRR</g:sale_price>'] : []),
        '    <g:condition>new</g:condition>',
        '    <g:identifier_exists>no</g:identifier_exists>',
        ...(product.category ? ['    <g:product_type>' + escapeXml(product.category) + '</g:product_type>'] : []),
        ...(product.weight_grams && product.weight_grams > 0
          ? ['    <g:shipping_weight>' + product.weight_grams + ' g</g:shipping_weight>']
          : []),
      ];
      return '  <item>\n' + lines.join('\n') + '\n  </item>';
    })
    .filter((item): item is string => item !== null);

  return xmlResponse(
    event,
    [
      '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
      '  <channel>',
      '    <title>پخش پرویز نیا</title>',
      `    <link>${escapeXml(`${siteUrl}/`)}</link>`,
      '    <description>محصولات آنلاین پخش پرویز نیا برای فید گوگل مرچنت</description>',
      ...items,
      '  </channel>',
      '</rss>',
    ].join('\n'),
  );
});
