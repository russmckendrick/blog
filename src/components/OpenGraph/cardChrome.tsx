import React from "react";
import fs from "node:fs/promises";
import path from "path";
import lockup from "../../data/logo-lockup.json";

// Workbench palette (light theme values from src/styles/global.css)
export const PAPER = "#FFFFFF";
export const TINT = "#F4F4F5";
export const INK = "#0B0B0C";
export const MIST = "#5E5E66";
export const HAIRLINE = "#E6E6E9";
// The card surface is always light.
export const ACCENT_FILL = "#49647F"
export const ACCENT = ACCENT_FILL

export const FONT = "Geist";

// Pictographs don't belong on the card: the renderer would need a CDN fetch
// per emoji to draw them, and a headline set in Geist reads better without
// them anyway.
export const stripEmoji = (text: string) =>
  text
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();

// Cards always place the light mark on paper, including the white cover pill.
export const LOCKUP_RATIO = lockup.width / lockup.height;

function lockupDataUri(
  russ: string,
  cloud: string,
  punct: string,
) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${lockup.viewBox}"><g transform="${lockup.mark.transform}">${lockup.mark.light}</g><path d="${lockup.wordmark.russ}" fill="${russ}"/><path d="${lockup.wordmark.dot}" fill="${punct}"/><path d="${lockup.wordmark.cloud}" fill="${cloud}"/><rect x="${lockup.caret.x}" y="${lockup.caret.y}" width="${lockup.caret.width}" height="${lockup.caret.height}" rx="${lockup.caret.rx}" fill="${punct}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export const LOCKUP_ON_PAPER = () => lockupDataUri(INK, MIST, "#35495E")

const IMAGE_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/**
 * Reads an image file and returns it as a data URI for an <img> on the card.
 *
 * The bytes go in as they are: Takumi decodes them natively and `objectFit:
 * "cover"` does the cropping, so there is no resize step and no size ceiling
 * to stay under. Throws on a missing file or unknown extension so callers can
 * decide what a missing image means for their card.
 */
export async function imageDataUri(filePath: string): Promise<string> {
  const mime = IMAGE_MIME[path.extname(filePath).toLowerCase()];
  if (!mime) throw new Error(`Unsupported image type: ${filePath}`);
  const bytes = await fs.readFile(filePath);
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

export function resolveCoverPath(coverImagePath: string): string {
  if (path.isAbsolute(coverImagePath)) return coverImagePath;
  if (coverImagePath.includes("../../assets/")) {
    return path.join(
      process.cwd(),
      coverImagePath.replace("../../assets/", "src/assets/"),
    );
  }
  return path.join(process.cwd(), "public", coverImagePath);
}

/**
 * Resolves a site-root URL path ("/assets/…/Album.jpg") to the file under
 * public/ that serves it.
 *
 * Kept separate from resolveCoverPath because these two take different things
 * that look identical: a leading slash means "site root" here and "filesystem
 * root" there, so feeding one of these paths to resolveCoverPath silently looks
 * for the file at the top of the disk and finds nothing.
 */
export function resolvePublicAsset(urlPath: string): string {
  return path.join(process.cwd(), "public", urlPath.replace(/^\/+/, ""));
}

// Headlines are set as large as they can be without the block outgrowing the
// space above the meta line. Roughly 30 characters fit a line at 50px.
export function headlineSize(length: number, ladder: number[]): number {
  if (length > 110) return ladder[3];
  if (length > 78) return ladder[2];
  if (length > 52) return ladder[1];
  return ladder[0];
}

export function MetaLine({ items, color }: { items: string[]; color: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "12px",
        fontSize: "21px",
        fontWeight: 500,
        color,
      }}
    >
      {items.flatMap((item, i) =>
        i === 0
          ? [<span key={i}>{item}</span>]
          : [
              <span key={`sep-${i}`} style={{ opacity: 0.5 }}>
                ·
              </span>,
              <span key={i}>{item}</span>,
            ],
      )}
    </div>
  );
}
