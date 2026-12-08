import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Mosaico cinético de produtos UAI Tofu — grade 2x4 em que cada célula
// cicla de forma independente e assíncrona entre foto de produto + cor de
// fundo (inspirado na referência de vídeo de produto compartilhada pelo
// cliente). Termina com a logo crescendo e dominando o frame.
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 60;
export const DURATION = 600;

// Cores exatas do manual de marca (página "Paleta de Cores"). O marrom
// (#996D3C) foi removido do ciclo — contra as fotos de produto (caixa e
// tofu também em tons quentes/terrosos) o contraste ficava fraco.
const RED = '#CC2419';
const GOLD = '#FABF2B';
const GREEN = '#3B4D35';
const CREAM = '#FFFDF6';

const PALETTE = [RED, GOLD, GREEN];

const clampCfg = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ci = (
  frame: number,
  range: [number, number],
  output: [number, number],
  easing?: (t: number) => number
) => interpolate(frame, range, output as number[], { easing, ...clampCfg });

// Mapeia um valor de spring (0→1, com overshoot quando a config é
// sub-amortecida) SEM travar o lado direito — é o que deixa o "bounce"
// realmente visível em vez de ser cortado pelo clamp.
const bounceMap = (sp: number, output: [number, number]) =>
  interpolate(sp, [0, 1], output as number[], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'extend',
  });

const PRODUCTS = [
  'box-frescal.png',
  'box-defumado.png',
  'box-fatiado.png',
  'slices-fan.png',
  'cube-whole-dark.png',
  'cube-whole-light.png',
];

const COLS = 2;
const ROWS = 4;
const GAP = 8;
const CELL_W = (WIDTH - GAP * (COLS - 1)) / COLS;
const CELL_H = (HEIGHT - GAP * (ROWS - 1)) / ROWS;

const CYCLE = 150;
const FADE_WINDOW = 26;
const SLIDES_PER_CELL = 4;

const GRID_START = 0;
const ENTRANCE_DUR = 32;
const EXIT_START = 480;
const EXIT_DUR = 44;
const LOGO_START = 535;
const LOGO_SETTLE = 40;
const IDLE_START = 580;

type Slide = { productIdx: number; color: string };

const buildCellSlides = (cellIdx: number): Slide[] => {
  const slides: Slide[] = [];
  for (let k = 0; k < SLIDES_PER_CELL; k++) {
    const productIdx = (cellIdx + k * 2) % PRODUCTS.length;
    const color = PALETTE[(cellIdx + k) % PALETTE.length];
    slides.push({ productIdx, color });
  }
  return slides;
};

const Cell: React.FC<{
  frame: number;
  fps: number;
  row: number;
  col: number;
  cellIdx: number;
}> = ({ frame, fps, row, col, cellIdx }) => {
  const slides = buildCellSlides(cellIdx);
  const phase = (cellIdx * 37) % CYCLE;
  const localFrame = frame + phase;
  const cyclePos = localFrame % CYCLE;
  const idx = Math.floor(localFrame / CYCLE) % slides.length;
  const nextIdx = (idx + 1) % slides.length;

  const fadeStart = CYCLE - FADE_WINDOW;
  const fadeProgress = cyclePos >= fadeStart
    ? ci(cyclePos, [fadeStart, CYCLE], [0, 1], Easing.inOut(Easing.cubic))
    : 0;

  const current = slides[idx];
  const next = slides[nextIdx];

  // leve respiração de escala na foto visível, pra nunca ficar morto
  const breathe = 1 + Math.sin((frame + cellIdx * 19) * 0.018) * 0.012;

  // entrada: diagonal stagger, bounce com overshoot (spring sub-amortecida)
  // + leve chegada de baixo + rotação de assentamento — nunca um scale seco.
  const diag = row + col;
  const entryDelay = GRID_START + diag * 6;
  const entrySp = spring({
    frame: Math.max(0, frame - entryDelay),
    fps,
    config: { damping: 12, mass: 0.75, stiffness: 130 },
  });
  const entryScale = bounceMap(entrySp, [0.45, 1]);
  const entryY = ci(entrySp, [0, 1], [38, 0]);
  const entryRotate = bounceMap(entrySp, [(col === 0 ? -1 : 1) * 5, 0]);
  const entryOpacity = ci(frame, [entryDelay, entryDelay + 12], [0, 1]);
  const entryBlur = ci(frame, [entryDelay, entryDelay + ENTRANCE_DUR * 0.5], [14, 0]);

  // saída: quadrupla (escala + blur + opacity + leve translateY), diagonal reversa
  const maxDiag = (ROWS - 1) + (COLS - 1);
  const exitDelay = EXIT_START + (maxDiag - diag) * 6;
  const exitP = ci(frame, [exitDelay, exitDelay + EXIT_DUR], [0, 1], Easing.in(Easing.exp));
  const exitScale = ci(exitP, [0, 1], [1, 0.9]);
  const exitBlur = ci(exitP, [0, 1], [0, 22]);
  const exitOpacity = ci(exitP, [0.3, 1], [1, 0]);
  const exitY = ci(exitP, [0, 1], [0, 30]);

  // troca de slide dentro da célula: nunca um crossfade de opacidade puro —
  // a foto que sai encolhe+desfoca, a que entra assenta de um scale maior
  // com leve blur, as duas com um toque de deslocamento vertical oposto.
  const outP = ci(cyclePos, [fadeStart, fadeStart + FADE_WINDOW * 0.75], [0, 1], Easing.in(Easing.cubic));
  const inP = ci(cyclePos, [fadeStart + FADE_WINDOW * 0.3, CYCLE], [0, 1], Easing.out(Easing.cubic));

  const currentOpacity = 1 - ci(outP, [0.15, 1], [0, 1]);
  const currentScale = ci(outP, [0, 1], [1, 0.9]);
  const currentBlur = ci(outP, [0, 1], [0, 10]);
  const currentY = ci(outP, [0, 1], [0, -14]);

  const nextOpacity = ci(inP, [0, 0.85], [0, 1]);
  const nextScale = ci(inP, [0, 1], [1.1, 1]);
  const nextBlur = ci(inP, [0, 0.6], [8, 0]);
  const nextY = ci(inP, [0, 1], [16, 0]);

  const renderSlide = (
    slide: Slide,
    opacity: number,
    scale: number,
    blur: number,
    y: number
  ) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: slide.color,
        opacity,
        transform: `scale(${scale}) translateY(${y}px)`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
      }}
    >
      <Img
        src={staticFile(`uai-tofu/products/${PRODUCTS[slide.productIdx]}`)}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: '72%',
          transform: `translate(-50%, -50%) scale(${breathe})`,
          filter: 'drop-shadow(0 18px 26px rgba(0,0,0,0.35))',
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: col * (CELL_W + GAP),
        top: row * (CELL_H + GAP),
        width: CELL_W,
        height: CELL_H,
        overflow: 'hidden',
        opacity: entryOpacity * exitOpacity,
        transform: `scale(${entryScale * exitScale}) translateY(${entryY + exitY}px) rotate(${entryRotate}deg)`,
        filter: `blur(${entryBlur + exitBlur}px)`,
      }}
    >
      {renderSlide(current, currentOpacity, currentScale, currentBlur, currentY)}
      {fadeProgress > 0 ? renderSlide(next, nextOpacity, nextScale, nextBlur, nextY) : null}
    </div>
  );
};

const LogoCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const bgOpacity = ci(frame, [EXIT_START + 10, EXIT_START + 10 + 60], [0, 1]);
  const sp = spring({
    frame: Math.max(0, frame - LOGO_START),
    fps,
    // sub-amortecida de propósito: overshoot visível (bounce) no pop final,
    // o "flourish" de badge/ícone do mandamento de entradas.
    config: { damping: 10, mass: 0.85, stiffness: 105 },
  });
  const scale = bounceMap(sp, [0, 1]);
  const rotate = bounceMap(sp, [-10, 0]);
  const opacity = ci(frame, [LOGO_START, LOGO_START + 14], [0, 1]);
  const idle = frame > IDLE_START ? Math.sin((frame - IDLE_START) * 0.03) * 0.015 : 0;
  // depois do pop inicial, a logo continua crescendo lentamente até o
  // último frame — reforça a sensação de "dominar o frame" no final.
  const continuedGrowth = ci(frame, [LOGO_START + LOGO_SETTLE, DURATION], [1, 1.28], Easing.inOut(Easing.cubic));
  const finalScale = scale * continuedGrowth + idle;

  const DIAMETER = 820;
  const d = DIAMETER * finalScale;
  const logoW = d * 0.6;
  const logoH = logoW * (1264 / 1549);

  return (
    <AbsoluteFill style={{ opacity: bgOpacity, backgroundColor: GREEN }}>
      <div
        style={{
          position: 'absolute',
          left: WIDTH / 2 - d / 2,
          top: HEIGHT / 2 - d / 2,
          width: d,
          height: d,
          borderRadius: '50%',
          background: CREAM,
          opacity,
          transform: `rotate(${rotate}deg)`,
          boxShadow: '0 30px 70px rgba(0,0,0,0.35)',
        }}
      />
      <Img
        src={staticFile('uai-tofu/logo.png')}
        style={{
          position: 'absolute',
          left: WIDTH / 2 - logoW / 2,
          top: HEIGHT / 2 - logoH / 2,
          width: logoW,
          height: logoH,
          opacity,
          transform: `rotate(${rotate}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const UaiTofuMosaicCycle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cells: React.ReactNode[] = [];
  let cellIdx = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      cells.push(
        <Cell key={cellIdx} frame={frame} fps={fps} row={row} col={col} cellIdx={cellIdx} />
      );
      cellIdx++;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: GREEN }}>
      {cells}
      <LogoCard frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
