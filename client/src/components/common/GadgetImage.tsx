import { useState, useEffect } from 'react';
import { CATEGORY_FALLBACK_IMAGE } from '../../utils/constants';
import { GadgetCategory } from '../../types';

interface GadgetImageProps {
  src: string;
  alt: string;
  category?: GadgetCategory;
  className?: string;
}

export function GadgetImage({ src, alt, category = 'Accessory', className = '' }: GadgetImageProps) {
  const fallback = CATEGORY_FALLBACK_IMAGE[category] || '/gadgets/accessory.svg';
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      className={className}
    />
  );
}
