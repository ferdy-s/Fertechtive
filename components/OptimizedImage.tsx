
"use client";

import { useEffect, useState } from "react";

type ImageVariant = {
  width: number;
  height: number;
  url: string;
};

type ImageManifest = {
  variants: ImageVariant[];
};

type OptimizedImageProps = Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  "src" | "srcSet"
> & {
  src: string;
  sizes?: string;
};

function getManifestUrl(src: string): string | null {
  try {
    const url = new URL(src);
    const pathname = url.pathname;
    const lastSlash = pathname.lastIndexOf("/");

    if (lastSlash === -1) return null;

    url.pathname = `${pathname.substring(0, lastSlash)}/manifest.json`;
    url.search = "";
    url.hash = "";

    return url.toString();
  } catch {
    return null;
  }
}

export default function OptimizedImage({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  ...props
}: OptimizedImageProps) {
  const [srcSet, setSrcSet] = useState<string | undefined>();

  useEffect(() => {
    let active = true;

    async function loadManifest() {
      const manifestUrl = getManifestUrl(src);

      if (!manifestUrl) {
        setSrcSet(undefined);
        return;
      }

      try {
        const response = await fetch(manifestUrl);

        if (!response.ok) {
          setSrcSet(undefined);
          return;
        }

        const manifest: ImageManifest = await response.json();

        if (!Array.isArray(manifest.variants)) {
          setSrcSet(undefined);
          return;
        }

        const generatedSrcSet = manifest.variants
          .filter(
            (variant) =>
              typeof variant.url === "string" &&
              typeof variant.width === "number",
          )
          .sort((a, b) => a.width - b.width)
          .map((variant) => `${variant.url} ${variant.width}w`)
          .join(", ");

        if (active) {
          setSrcSet(generatedSrcSet || undefined);
        }
      } catch (error) {
        console.error("Gagal membaca image manifest:", error);

        if (active) {
          setSrcSet(undefined);
        }
      }
    }

    loadManifest();

    return () => {
      active = false;
    };
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt ?? ""}
    />
  );
}
