import type { MetadataRoute } from 'next';

/**
 * Solo dos URLs reales. El idioma se decide por cookie sobre la MISMA URL, así
 * que aquí no hay alternates que declarar — declararlos sería mentirle a Google
 * sobre URLs que no existen.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://jonni-ai.com', changeFrequency: 'monthly', priority: 1 },
    { url: 'https://jonni-ai.com/uses', changeFrequency: 'monthly', priority: 0.5 },
  ];
}
