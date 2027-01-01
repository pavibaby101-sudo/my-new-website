import { cn } from '@/lib/cn';

/**
 * Procedural hardcover face: foil title, tagline, geometric line art, folio
 * marks. Pure presentational (server + client safe) so the product cards,
 * the hero stage and the checkout summary all render the same cover.
 */
export function BookCoverArt({
  title,
  subtitle,
  format,
  tagline,
  index = 0,
  className,
}: {
  title: string;
  subtitle?: string;
  format?: string;
  tagline?: string;
  index?: number;
  className?: string;
}) {
  const bottomLine = format ?? 'Digital edition';

  return (
    <div className={cn('dp-cover-art', className)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 300 420"
        preserveAspectRatio="xMidYMid slice"
        className="dp-cover-lines"
      >
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="238" cy="316" r="128" />
          <circle cx="238" cy="316" r="94" />
          <circle cx="238" cy="316" r="60" />
          <path d="M238 188v256M110 316h256" />
          <path d="M86 104h64" />
          <path d="M86 114h36" />
          <path d="M86 124h48" />
        </g>
        <g fill="currentColor">
          <circle cx="238" cy="316" r="3.2" />
          <circle cx="152" cy="238" r="1.7" />
          <circle cx="256" cy="140" r="1.7" />
        </g>
      </svg>

      <div className="dp-cover-top">
        <span>Cinder Press</span>
        <span>Ed. {String(index + 1).padStart(2, '0')}</span>
      </div>

      <div className="dp-cover-mid">
        <span className="dp-cover-title">{title}</span>
        {tagline || subtitle ? (
          <span className="dp-cover-tagline">{tagline || subtitle}</span>
        ) : null}
      </div>

      <div className="dp-cover-bottom">
        <span className="dp-cover-star" aria-hidden="true">
          *
        </span>
        <span>{bottomLine}</span>
      </div>
    </div>
  );
}
