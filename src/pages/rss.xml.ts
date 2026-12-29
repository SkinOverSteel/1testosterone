import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { publication, path } from '../lib/publication';

export const GET: APIRoute = async ({ site }) => {
  const { chapters } = await publication();
  return rss({
    title: 'One Testosterone',
    description: 'An independent publication on testosterone, from molecular identity to clinical evidence.',
    site: site!,
    items: chapters.sort((a,b) => b.data.published.localeCompare(a.data.published)).map(({ id, data }) => ({
      title: data.title, description: data.summary, pubDate: new Date(data.published), link: path(id),
    })),
  });
};
