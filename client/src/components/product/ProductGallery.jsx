import { useRef, useState } from 'react';
import ProductImage from '../ui/ProductImage.jsx';
import './ProductGallery.css';

const SWIPE_MIN = 40; // px of horizontal travel that counts as a swipe

function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d={dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Product detail gallery: the main image (4:5 on the plain mat) plus, when the product has more than one
 * image, a thumbnail row (the primary first) that switches it with a 0.3s cross-fade, prev/next arrows,
 * swipe on touch, and ← / → keys while focus is inside the gallery. One image: just the main image.
 */
export default function ProductGallery({ product, ratio = 0.8, sizes, className = '' }) {
  const { primary, gallery } = product.images;
  const images = primary ? [primary, ...gallery] : [];
  const [active, setActive] = useState(0);
  const touchX = useRef(null);

  if (images.length < 2) {
    return <ProductImage product={product} ratio={ratio} eager sizes={sizes} className={className} />;
  }

  const count = images.length;
  const go = (i) => setActive((i + count) % count);
  const label = (i) => `${product.name} — image ${i + 1} of ${count}`;

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
  };
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) >= SWIPE_MIN) go(active + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="pdp-gallery" role="group" aria-roledescription="carousel" aria-label={`${product.name} images`} onKeyDown={onKeyDown}>
      <div
        className={`media media--mat pdp-gallery__main ${className}`.trim()}
        style={{ aspectRatio: ratio }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={i === active ? `${product.name} — ${product.subtitle}` : ''}
            aria-hidden={i === active ? undefined : true}
            className={`pdp-gallery__slide${i === active ? ' is-active' : ''}`}
            sizes={sizes}
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchpriority={i === 0 ? 'high' : undefined}
            decoding="async"
          />
        ))}
        <button type="button" className="pdp-gallery__arrow pdp-gallery__arrow--prev" aria-label="Previous image" onClick={() => go(active - 1)}>
          <Chevron dir="prev" />
        </button>
        <button type="button" className="pdp-gallery__arrow pdp-gallery__arrow--next" aria-label="Next image" onClick={() => go(active + 1)}>
          <Chevron dir="next" />
        </button>
        <p className="pdp-gallery__status" aria-live="polite">{`Image ${active + 1} of ${count}`}</p>
      </div>

      <ul className="pdp-hero__gallery pdp-gallery__thumbs">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              className={`pdp-gallery__thumb${i === active ? ' is-active' : ''}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => go(i)}
            >
              <img src={src} alt={label(i)} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
