'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import styles from './TiltedGallery.module.css';

interface TiltedGalleryProps {
  images: string[];
}

export default function TiltedGallery({ images }: TiltedGalleryProps) {
  // Photos whose optimized version failed: load the original file instead
  const [useOriginal, setUseOriginal] = useState<Set<string>>(new Set());
  // Photos whose original failed too: hide them
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  // Built during render (not in an effect) so the images are in the server HTML
  const rows = useMemo(() => {
    const numRows = 5;
    const newRows: string[][] = Array.from({ length: numRows }, () => []);

    images.forEach((img, idx) => {
      newRows[idx % numRows].push(img);
    });

    // Three copies of each row make the scroll loop seamless
    return newRows.filter(row => row.length > 0).map(row => [...row, ...row, ...row]);
  }, [images]);

  const handleImageError = (imgUrl: string, wasOriginal: boolean) => {
    if (!wasOriginal) {
      setUseOriginal(prev => new Set(prev).add(imgUrl));
      return;
    }
    setImageErrors(prev => new Set(prev).add(imgUrl));
    console.error('Failed to load image:', imgUrl);
  };

  // If no images, show placeholder
  if (images.length === 0) {
    return (
      <div className={styles.gallery}>
        <div className={styles.emptyState}>
          <p>No gallery images available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryInner}>
        {rows.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={styles.galleryRow}
            style={{
              animationDelay: `${rowIdx * -2}s`,
              animationDirection: rowIdx % 2 === 0 ? 'normal' : 'reverse'
            }}
          >
            {row.map((imgUrl, imgIdx) => {
              // Skip images that failed to load
              if (imageErrors.has(imgUrl)) {
                return null;
              }

              return (
                <div key={`${rowIdx}-${imgIdx}`} className={styles.galleryItem}>
                  <Image
                    src={imgUrl}
                    alt={`Gallery image ${imgIdx + 1}`}
                    width={280}
                    height={180}
                    unoptimized={useOriginal.has(imgUrl)}
                    onError={() => handleImageError(imgUrl, useOriginal.has(imgUrl))}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
