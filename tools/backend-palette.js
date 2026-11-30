// The original reader styles predate its CSS variables and still contain paper
// and sage literals. Tint those surfaces at build time so edition 2 can use
// the same component CSS, including its responsive rules and interaction states.
export function tintFieldnoteColor(match, prefix, hex) {
  const [r, g, b] = hex.slice(0, 6).match(/../g).map(channel => parseInt(channel, 16));
  const high = Math.max(r, g, b), low = Math.min(r, g, b), delta = high - low;
  if (!delta) return match;
  const lightness = (high + low) / 510;
  const saturation = delta / (255 - Math.abs(high + low - 255));
  const hue = ((high === r ? (g - b) / delta : high === g ? (b - r) / delta + 2 : (r - g) / delta + 4) * 60 + 360) % 360;
  const paper = hue >= 25 && hue <= 75 && lightness >= .58 && (saturation < .58 || lightness > .87);
  const sage = hue > 75 && hue < 145 && lightness >= .24 && saturation < .58;
  if (!paper && !sage) return match;
  const tint = paper ? Math.min(.39, Math.max(.11, saturation * .7)) : Math.min(.45, saturation + .09);
  const chroma = (1 - Math.abs(2 * lightness - 1)) * tint;
  const base = lightness - chroma / 2;
  // A common 154° mint hue with each original tone's lightness and alpha.
  return prefix + [0, chroma, chroma * 34 / 60]
    .map(channel => Math.round(255 * (channel + base)).toString(16).padStart(2, '0')).join('') + hex.slice(6);
}

export function backendPalette() {
  return {
    postcssPlugin: 'dolbeom-backend-palette',
    Once(root) {
      root.walkDecls(decl => {
        const file = decl.source?.input?.file?.replaceAll('\\', '/') || '';
        if (!file.includes('/src/') || file.endsWith('/backend-theme.css') || file.endsWith('/command-copy.css')) return;
        const selector = decl.parent.selector || '';
        if (/topic-gauge|\.hljs-|\bis-destructive\b/.test(selector)) return;
        decl.value = decl.value.replace(/(#|%23)([\da-f]{8}|[\da-f]{6})(?![\da-z])/gi, tintFieldnoteColor);
      });
    },
  };
}
