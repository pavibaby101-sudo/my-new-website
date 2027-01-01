import { cn } from '@/lib/cn';
import { BookCoverArt } from './BookCoverArt';

/**
 * Small static hardcover used on cards, related products and the checkout
 * summary. Same cover face as the hero's 3D stage, no animation.
 */
export function MiniBook({
  title,
  subtitle,
  format,
  coverBg,
  coverInk,
  coverSrc,
  index = 0,
  className,
}: {
  title: string;
  subtitle?: string;
  format?: string;
  coverBg: string;
  coverInk: string;
  coverSrc?: string;
  index?: number;
  className?: string;
}) {
  return (
    <div className={cn('relative aspect-[3/4.15] w-full', className)} style={{ perspective: '900px' }}>
      <div
        className="relative h-full w-full"
        style={{
          transform: 'rotateY(-20deg) rotateX(4deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        <div className="dp-book-pageblock" aria-hidden="true" />
        <div
          className="dp-book-cover"
          style={{ background: coverBg, color: coverInk }}
        >
          {coverSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverSrc} alt="" className="dp-cover-img" draggable={false} />
          ) : (
            <BookCoverArt
              title={title}
              subtitle={subtitle}
              format={format}
              index={index}
            />
          )}
        </div>
      </div>
    </div>
  );
}
