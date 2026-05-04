import { defineContentCollection } from './content-collection';
import { ContentBlock } from './blocks/content-block';
import { CtaBlock } from './blocks/cta';
import { FaqBlock } from './blocks/faq';
import { FeaturesBlock } from './blocks/features';
import { HeroBlock } from './blocks/hero';
import { slugField } from './fields/slug';

export const Pages = defineContentCollection({
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'reviewStatus', '_status', 'publishedAt'],
    description: 'Freeform pages built from layout blocks.',
  },
  includeSeoFields: true,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField({ pathStyle: true }),
    {
      name: 'layout',
      type: 'blocks',
      required: true,
      blocks: [HeroBlock, ContentBlock, CtaBlock, FeaturesBlock, FaqBlock],
      admin: { description: 'Build the page from reusable layout sections.' },
    },
  ],
});
