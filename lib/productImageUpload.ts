const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function matchesImageSignature(type: string, bytes: Uint8Array): boolean {
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (type === "image/webp") {
    return bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export async function uploadImageToDataUrl(file: File): Promise<string> {
  if (!allowedTypes.has(file.type)) {
    throw new Error("Images must be JPG, PNG, or WebP");
  }
  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    throw new Error("Each image must be smaller than 2 MB");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesImageSignature(file.type, bytes)) {
    throw new Error("The uploaded image file is invalid");
  }
  return `data:${file.type};base64,${Buffer.from(bytes).toString("base64")}`;
}

export function validateImageDataUrl(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") throw new Error("Invalid product image");
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) throw new Error("Images must be valid JPG, PNG, or WebP files");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_SIZE) {
    throw new Error("Each image must be smaller than 2 MB");
  }
  if (!matchesImageSignature(match[1], bytes)) {
    throw new Error("The uploaded image file is invalid");
  }
  return value;
}

export const MAX_PRODUCT_IMAGE_SIZE = MAX_IMAGE_SIZE;
