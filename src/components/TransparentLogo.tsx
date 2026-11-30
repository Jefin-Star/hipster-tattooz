import { useEffect, useState } from 'react';

interface TransparentLogoProps {
  src: string;
  alt: string;
  className?: string;
}

export function TransparentLogo({ src, alt, className = '' }: TransparentLogoProps) {
  const [processedSrc, setProcessedSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (!active) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = Math.max(r, g, b);

          if (lum <= 16) {
            data[i + 3] = 0;
          } else {
            const alpha = lum >= 90 ? 255 : Math.round(((lum - 16) / (90 - 16)) * 255);
            data[i] = 245;
            data[i + 1] = 244;
            data[i + 2] = 240;
            data[i + 3] = alpha;
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        if (active) {
          setProcessedSrc(dataUrl);
        }
      } catch {
        // Fallback to original image if canvas pixel read is unavailable
      }
    };

    img.src = src;

    return () => {
      active = false;
    };
  }, [src]);

  return (
    <img
      src={processedSrc ?? src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`${className} ${processedSrc ? '' : 'mix-blend-lighten'}`}
    />
  );
}
