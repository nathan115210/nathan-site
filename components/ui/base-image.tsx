import Image, { type ImageProps } from "next/image";

export type BaseImageProps = Omit<ImageProps, "alt"> & {
  /**
   * Describe meaningful images. Use an empty string only when nearby text
   * already communicates the same information.
   */
  alt: string;
};

export function BaseImage({ alt, ...props }: BaseImageProps) {
  return <Image alt={alt} {...props} />;
}
