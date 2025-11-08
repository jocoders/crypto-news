import { db } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { news } from '@/db/schema';
import { unstable_cacheTag as cacheTag } from 'next/cache';

export async function getNews() {
  'use cache';
  cacheTag('news');

  try {
    const result = await db.query.news.findMany({
      with: {
        user: true,
      },
      orderBy: (news, { desc }) => [desc(news.createdAt)],
    });

    //cacheLife('days')

    return result;
  } catch (error) {
    console.error('Error fetching news:', error);
    throw new Error('Failed to fetch news');
  }
}

export const getNewsItem = async (id: number) => {
  try {
    const result = await db.query.news.findFirst({
      where: eq(news.id, id),
      with: {
        user: true,
      },
    });

    return result;
  } catch (err) {
    console.error('Error getting news item:', err);
    return null;
  }
};
