import { NewsCategoryTabs } from './components/NewsCategoryTabs';
import { NewsCard } from './components/NewsCard';
import { getNews } from '@/lib/repositories/news.repository';
import { format } from 'date-fns';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'news', label: 'News' },
  { key: 'media', label: 'Media' },
  { key: 'blog', label: 'Blog' },
  { key: 'twitter', label: 'Twitter' },
  { key: 'reddit', label: 'Reddit' },
];

// Default placeholder image for crypto news
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800&q=80';

export default async function NewsPage() {
  const newsPosts = await getNews();

  return (
    <div className="min-h-screen bg-background sm:px-6 md:px-10 lg:px-16 xl:px-20">
      <div className="px-6 pt-18 pb-4">
        <h1 className="text-5xl font-bold text-canvas-text-contrast mb-2">
          Crypto Trends Today
        </h1>
        <p className="text-lg text-canvas-text">
          Stay updated with the latest insights, market movements, and trends in
          the crypto world — explore now!
        </p>
      </div>

      <NewsCategoryTabs categories={CATEGORIES} sticky={true} />

      <div className="px-6 py-8">
        {newsPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-canvas-text">
              No news available yet. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {newsPosts.map((news) => (
              <NewsCard
                key={news.id}
                title={news.title}
                author={news.author || news.source_title || 'CryptoPanic'}
                date={format(new Date(news.published_at), 'MMM dd, yyyy')}
                category={news.kind}
                image={news.image || DEFAULT_IMAGE}
                size="medium"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
