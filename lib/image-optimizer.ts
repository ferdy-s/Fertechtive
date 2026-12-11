import sharp from "sharp";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_INPUT_PIXELS = 40_000_000; // 40 MP

const SUPPORTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const TARGET_WIDTHS = [480, 768, 1280, 1920];

export type OptimizedImageVariant = {
  width: number;
  height: number;
  path: string;
  buffer: Buffer;
};

export async function optimizeImage(file: File): Promise<{
  variants: OptimizedImageVariant[];
  format: "webp";
}> {
  if (!SUPPORTED_MIME_TYPES.includes(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const input = Buffer.from(await file.arrayBuffer());

  const image = sharp(input, {
    limitInputPixels: MAX_INPUT_PIXELS,
    failOn: "error",
  });

  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("Dimensi gambar tidak valid.");
  }

  if (!["jpeg", "png", "webp"].includes(metadata.format ?? "")) {
    throw new Error("Format file gambar tidak didukung.");
  }

  // Orientasi EXIF dapat menukar lebar dan tinggi.
  const swapsDimensions = [5, 6, 7, 8].includes(
    metadata.orientation ?? 0
  );

  const originalWidth = swapsDimensions
    ? metadata.height
    : metadata.width;

  const originalHeight = swapsDimensions
    ? metadata.width
    : metadata.height;

  const widths = TARGET_WIDTHS.filter(
    (width) => width < originalWidth
  );

  // Selalu hasilkan satu varian dengan lebar asli jika gambar kecil.
  widths.push(
    originalWidth <= TARGET_WIDTHS[0]
      ? originalWidth
      : Math.min(originalWidth, TARGET_WIDTHS[TARGET_WIDTHS.length - 1])
  );

  const uniqueWidths = [...new Set(widths)].sort((a, b) => a - b);

  const variants: OptimizedImageVariant[] = [];

  for (const width of uniqueWidths) {
    const result = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize({
        width,
        withoutEnlargement: true,
        fit: "inside",
      })
      .webp({
        quality: 82,
        effort: 4,
      })
      .toBuffer({ resolveWithObject: true });

    variants.push({
      width: result.info.width,
      height: result.info.height,
      path: `${result.info.width}.webp`,
      buffer: result.data,
    });
  }

  return {
    variants,
    format: "webp",
  };
}