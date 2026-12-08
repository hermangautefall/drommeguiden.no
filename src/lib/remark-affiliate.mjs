// Remark-plugin som injiserer et affiliate-banner rett etter foerste H2.
//
//   droemmeartikler  → soulmate
//   soevnartikler    → yusleep
//
// Bannerne ligger IKKE i .ad-container. Den beholderen inneholder en ekte
// <ins class="adsbygoogle"> med kontoens client-ID, og aa legge en
// affiliate-lenke inni den ville blandet egen annonsering med
// AdSense-inventar i én og samme boks.
//
// Lenkene har rel="sponsored" — Google Search Essentials krever at betalte
// lenker merkes. Uten det ville hver eneste artikkel baaret en umerket
// affiliate-lenke.
//
// Artikler med `sensitivt: true` i frontmatter faar ingen banner. Soulmate-
// annonsen lover aa tegne portrettet av din fremtidige sjelevenn, og den sto
// rett under overskriften «Was bedeutet es, von seinem verstorbenen Partner
// zu traeumen?». De 42 sensitive artiklene per spraak handler om doed, sorg,
// selvmord, vold og sykdom — det er ikke sider aa selge sjelevenner paa.
// Bunnannonsen i layouten og AdSense-feltene staar som foer, saa sidene
// tjener fortsatt penger.

import { affiliateHtml } from './affiliate-html.mjs';

const REGLER = [
  { mnst: /[/\\]content[/\\]drommer(?:-sv|-da|-de|-en)?[/\\]/, annonse: 'soulmate' },
  { mnst: /[/\\]content[/\\]sovn(?:-sv|-da|-de|-en)?[/\\]/, annonse: 'yusleep' },
];

export default function remarkAffiliate() {
  return function transformer(tree, file) {
    const filePath = String(file?.path || file?.history?.[0] || '');
    const regel = REGLER.find((r) => r.mnst.test(filePath));
    if (!regel) return;
    if (file?.data?.astro?.frontmatter?.sensitivt === true) return;

    const lang = /-sv[/\\]/.test(filePath) ? 'sv' : /-da[/\\]/.test(filePath) ? 'da' : /-de[/\\]/.test(filePath) ? 'de' : /-en[/\\]/.test(filePath) ? 'en' : 'nb';

    const children = tree.children || [];
    const i = children.findIndex((n) => n.type === 'heading' && n.depth === 2);
    if (i === -1) return;

    children.splice(i + 1, 0, {
      type: 'html',
      value: affiliateHtml({ annonse: regel.annonse, format: 'in-content', lang }),
    });
  };
}
