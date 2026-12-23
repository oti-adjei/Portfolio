import type { GalleryImage, ProjectStatus } from '../../../types/siteContent';

export type ImageType = NonNullable<GalleryImage['type']>;

export const IMAGE_TYPE_OPTIONS: { value: ImageType; label: string }[] = [
  { value: 'web', label: 'Website screenshot' },
  { value: 'mobile', label: 'Phone screen' },
  { value: 'product', label: 'Product shot / render' },
];

export const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: 'building', label: 'Building — in progress' },
  { value: 'shipped', label: 'Shipped — built and out' },
  { value: 'experiment', label: 'Experiment — playing / learning' },
];
