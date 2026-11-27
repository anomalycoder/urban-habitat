import React, { useState, useEffect } from "react";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  containerClassName?: string;
}

const DEFAULT_FALLBACK = "/product-sofa-1.jpg";

export function SafeImage({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK,
  className = "",
  containerClassName = "",
  onClick,
  ...rest
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState<string>(src || fallbackSrc);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
    setIsLoaded(false);
  }, [src, fallbackSrc]);

  return (
    <div className={`relative overflow-hidden bg-parchment ${containerClassName}`}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-parchment animate-pulse"
        />
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading={rest.loading || "lazy"}
        onClick={onClick}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          setIsLoaded(true);
          if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
          } else if (imgSrc !== DEFAULT_FALLBACK) {
            setImgSrc(DEFAULT_FALLBACK);
          }
        }}
        className={`${className} transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        {...rest}
      />
    </div>
  );
}
