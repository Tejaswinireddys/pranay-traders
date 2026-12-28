import type { CSSProperties, ImgHTMLAttributes } from "react";
import type { PhotoData } from "@/lib/photos";

/** A blurred preview behind an image, for the moment before it loads. */
export function blurStyle(photo: PhotoData): CSSProperties {
  return {
    backgroundImage: `url("${photo.blur}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

/**
 * The file for a photo that fills the screen. script/prerender-meta.ts preloads
 * by the same 800px rule, so keep the two in step.
 */
export function screenSrc(photo: PhotoData): string {
  const files = photo.files;
  const small =
    files.find(([width]) => width >= 800) ?? files[files.length - 1];
  return window.matchMedia("(max-width: 800px)").matches
    ? small[1]
    : files[files.length - 1][1];
}

interface Props extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "srcSet"
> {
  photo: PhotoData;
  alt: string;
  /** Fills the screen or the page width, so it is not a card-sized photo. */
  screen?: boolean;
}

export function Photo({ photo, alt, screen, sizes, style, ...rest }: Props) {
  // Cards never need the largest copy, even on sharp phone screens.
  const cards = photo.files.filter(([width]) => width <= 1000);
  return (
    <img
      {...rest}
      {...(screen
        ? { src: screenSrc(photo) }
        : {
            sizes: sizes ?? "(max-width: 640px) 100vw, 50vw",
            srcSet: cards.map(([width, url]) => `${url} ${width}w`).join(", "),
            src: cards[cards.length - 1][1],
          })}
      alt={alt}
      width={photo.width}
      height={photo.height}
      style={{ ...blurStyle(photo), ...style }}
    />
  );
}
