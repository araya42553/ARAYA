import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ProductImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F4ECEE] via-[#F2F0EC] to-[#E6ECE7] p-6 text-center select-none">
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E0DA] flex items-center justify-center mb-3 text-[#3F5E4D]">
          <Leaf className="w-5 h-5" />
        </div>
        <span className="font-display text-sm font-semibold text-[#1F1B18] line-clamp-2">
          {fallbackTitle || alt}
        </span>
        <span className="text-xs text-[#6B625B] mt-1">ARAYA Natural Soap</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
