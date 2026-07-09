// src/lib/og/load-google-font.ts
//
// Fetches a Google Font as raw TTF bytes for next/og's ImageResponse
// (Satori requires ttf/otf/woff — never woff2, and has no access to
// system fonts or next/font). Google's css2 API serves woff2 to
// browser-like Accept headers but falls back to `format('truetype')` for
// unrecognized clients — a bare Edge-runtime fetch() qualifies, so this
// reliably receives a ttf `src` url with no version-pinned gstatic URL to
// rot. See Design decision D4.

export async function loadGoogleFont(
  family: string,
  text: string,
): Promise<ArrayBuffer> {
  const params = new URLSearchParams({ family, text });
  const css = await fetch(`https://fonts.googleapis.com/css2?${params}`).then(
    (res) => res.text(),
  );
  const match = css.match(
    /src: url\(([^)]+)\) format\('(opentype|truetype)'\)/,
  );
  if (!match) {
    throw new Error(`loadGoogleFont: no ttf/otf resource found for "${family}"`);
  }
  // match[1] is the regex's mandatory (non-optional) capture group — a
  // successful match (guarded above) always populates it.
  const res = await fetch(match[1]!);
  if (!res.ok) {
    throw new Error(
      `loadGoogleFont: failed to fetch font binary for "${family}" (${res.status})`,
    );
  }
  return res.arrayBuffer();
}
