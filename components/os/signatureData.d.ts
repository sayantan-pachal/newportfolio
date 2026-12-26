export const SIGNATURE_VIEWBOX: string;
export const SIGNATURE_DRAW_MS: number;

export interface SignatureGlyph {
  id: string;
  d: string;
}

export interface SignatureStroke {
  id: string;
  glyphId: string;
  d: string;
  sw: number;
  dur: number;
  delay: number;
  ease: string;
}

export const SIGNATURE_GLYPHS: SignatureGlyph[];
export const SIGNATURE_STROKES: SignatureStroke[];
