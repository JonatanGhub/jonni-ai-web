import type { MetadataRoute } from 'next';

/** Las rutas de PDF no aportan nada al índice: el contenido ya está en la web. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/cv-es', '/cv-en'] },
    sitemap: 'https://jonni-ai.com/sitemap.xml',
  };
}
