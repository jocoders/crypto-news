'use client';

import { cn } from '@/lib/utils/style';

export interface NewsCardProps {
  title: string;
  author: string;
  date: string;
  category: string;
  image: string;
  size?: 'large' | 'medium';
  className?: string;
}

export const NewsCard = ({
  title,
  author,
  date,
  category,
  image,
  size = 'medium',
  className,
}: NewsCardProps) => {
  const isLarge = size === 'large';

  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-2xl group cursor-pointer',
        'transition-transform hover:scale-[1.02]',
        isLarge ? 'min-h-[400px] md:min-h-[500px]' : 'min-h-[280px]',
        className,
      )}
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform group-hover:scale-105"
        style={{ backgroundImage: `url(${image})` }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />

      {/* Content */}
      <div className="relative h-full flex flex-col justify-between p-6">
        {/* Category Tag */}
        <div className="flex">
          <span className="inline-block px-3 py-1 rounded-full bg-black/40 backdrop-blur-sm text-white text-xs font-medium">
            {category}
          </span>
        </div>

        {/* Title, Author, Date */}
        <div className="space-y-2">
          <h3
            className={cn(
              'font-bold text-white leading-tight',
              isLarge ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl',
            )}
          >
            {title}
          </h3>
          <div className="flex items-center gap-2 text-sm text-white/80">
            <span>{author}</span>
            <span>•</span>
            <span>{date}</span>
          </div>
        </div>
      </div>
    </article>
  );
};
