/**
 * Services Ahmed offers.
 *
 * Only entries with status 'published' are rendered. The Services section and
 * its navigation link disappear entirely when nothing is published, so the site
 * never lists a service Ahmed has not confirmed.
 */
import type { Localized } from './portfolio';

export interface Service {
  id: string;
  status: 'published' | 'placeholder';
  title: Localized;
  description: Localized;
}

export const services: readonly Service[] = [
  // TODO(Ahmed): confirm which services to list, then set status to 'published'.
  {
    id: 'service-placeholder',
    status: 'placeholder',
    title: { ar: 'اسم الخدمة', en: 'Service name' },
    description: { ar: 'وصف مختصر للخدمة.', en: 'Short description of the service.' },
  },
];

export const publishedServices = (list: readonly Service[] = services) =>
  list.filter((s) => s.status === 'published');
