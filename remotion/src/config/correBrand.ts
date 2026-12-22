/**
 * Corre Umuarama — identidade visual (logo oficial, extraída dos PDFs
 * fornecidos). Cores exatas amostradas da arte, não aproximadas.
 */
export const CORRE_BRAND = {
  blue: '#293F96',
  orange: '#F36717',
  white: '#FFFFFF',
} as const;

export const CORRE_VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 150, // 5s — serve tanto para abertura quanto para encerramento
} as const;

// Aspecto real do lockup extraído (largura/altura) — usar para não distorcer.
export const CORRE_LOGO_ASPECT = 2445 / 2841;
