'use client';

import Image, { ImageProps } from 'next/image';
import { cn } from '@/lib/utils';

interface OptimizedImageProps extends ImageProps {
  aspectRatio?: 'square' | 'portrait' | 'landscape' | 'auto';
}

export function OptimizedImage({ className, aspectRatio = 'auto', ...props }: OptimizedImageProps) {
  return (
    <div className={cn('relative overflow-hidden', aspectRatio === 'square' && 'aspect-square', aspectRatio === 'portrait' && 'aspect-[3/4]', aspectRatio === 'landscape' && 'aspect-[4/3]', className)}>
      <Image fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" {...props} />
    </div>
  );
}
