import type { Field } from 'payload';

export interface PublishingFieldsOptions {
  includeReviewStatus?: boolean;
}

export function publishingFields(
  options: PublishingFieldsOptions = {},
): Field[] {
  const { includeReviewStatus = true } = options;
  const fields: Field[] = [];

  if (includeReviewStatus) {
    fields.push({
      name: 'reviewStatus',
      type: 'select',
      defaultValue: 'draft',
      required: true,
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In Review', value: 'in_review' },
        { label: 'Approved', value: 'approved' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Editorial review status. Must be "Approved" before publishing.',
      },
    });
  }

  fields.push({
    name: 'publishedAt',
    type: 'date',
    index: true,
    admin: {
      position: 'sidebar',
      readOnly: true,
      description: 'Auto-set when first published.',
      date: { pickerAppearance: 'dayAndTime' },
    },
  });

  return fields;
}
