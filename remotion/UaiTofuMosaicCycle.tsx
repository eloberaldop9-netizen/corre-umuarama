import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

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

const PRODUCTS = [
  'box-frescal.png',
  'box-defumado.png',
  'box-fatiado.png',
  'slices-fan.png',
  'cube-whole-dark.png',
  'cube-whole-light.png',
];

// Na referência o produto preenche praticamente o quadro inteiro (quase
// sem margem) — é a própria foto, não um recorte flutuando com respiro.
// As caixinhas de embalagem são retangulares com rótulo/logo no topo, então
// usamos "contain" (sem cortar) mas com margens bem apertadas; os tofus
// abertos (fatias, cubos) não têm informação crítica de marca nas bordas,
// então preenchem o quadro inteiro tipo "cover" (sangrando/cortando um
// pouco nas pontas), igual a referência.
const BOX_PRODUCTS = new Set(['box-frescal.png', 'box-defumado.png', 'box-fatiado.png']);
const isBoxProduct = (filename: string) => BOX_PRODUCTS.has(filename);

const COLS = 2;
const ROWS = 4;
const GAP = 6;
const CELL_W = (WIDTH - GAP * (COLS - 1)) / COLS;
const CELL_H = (HEIGHT - GAP * (ROWS - 1)) / ROWS;

const CYCLE = 150;
const FADE_WINDOW = 26;

const GRID_START = 0;
const ENTRANCE_DUR = 26;
const EXIT_START = 480;
const EXIT_DUR = 44;
const LOGO_START = 535;
const LOGO_SETTLE = 40;
const IDLE_START = 580;

type Slide = { productIdx: number; color: string };

// Cada célula avança pela MESMA volta de 6 produtos, só que começando em
// um "offset" diferente. Células vizinhas (que dividem uma borda na
// grade 2x4) sempre recebem offsets diferentes — garantindo que nunca
// mostrem o mesmo produto ao mesmo tempo, mesmo cicladno de forma
// assíncrona (ver OFFSETS abaixo, croqui da grade):
//   row0: 0 1        row1: 3 4        row2: 0 1        row3: 3 4
const OFFSETS = [0, 1, 3, 4, 0, 1, 3, 4];

const buildCellSlides = (cellIdx: number): Slide[] => {
  const offset = OFFSETS[cellIdx % OFFSETS.length];
  const slides: Slide[] = [];
  for (let k = 0; k < PRODUCTS.length; k++) {
    const productIdx = (offset + k) % PRODUCTS.length;
    // cor usa o cellIdx cru (não o offset de produto) — se usasse o
    // mesmo offset, colunas inteiras ficariam sempre da mesma cor (0 e 3
    // caem no mesmo resto mod 3). Assim a grade mistura as 3 cores.
    const color = PALETTE[(cellIdx + k) % PALETTE.length];
    slides.push({ productIdx, color });
  }
  return slides;
};

const Cell: React.FC<{
  frame: number;
  row: number;
  col: number;
  cellIdx: number;
}> = ({ frame, row, col, cellIdx }) => {
  const slides = buildCellSlides(cellIdx);
  // jitter pequeno (bem menor que o CYCLE) só pra destravar o corte de
  // transição entre células — não chega a trocar qual produto está "na
  // vez", só quando exatamente o crossfade acontece.
  const phase = (cellIdx * 13) % 36;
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
  const breathe = 1 + Math.sin((frame + cellIdx * 19) * 0.018) * 0.01;

  // entrada: a célula só aparece — sem bounce, sem salto. Fade + leve
  // assentamento de escala (0.95→1), curva suave de chegada.
  const diag = row + col;
  const entryDelay = GRID_START + diag * 6;
  const entryScale = ci(frame, [entryDelay, entryDelay + ENTRANCE_DUR], [0.95, 1], Easing.out(Easing.cubic));
  const entryOpacity = ci(frame, [entryDelay, entryDelay + 16], [0, 1], Easing.out(Easing.cubic));
  const entryBlur = ci(frame, [entryDelay, entryDelay + ENTRANCE_DUR * 0.7], [6, 0]);

  // saída: quadrupla (escala + blur + opacity + leve translateY), diagonal reversa
  const maxDiag = (ROWS - 1) + (COLS - 1);
  const exitDelay = EXIT_START + (maxDiag - diag) * 6;
  const exitP = ci(frame, [exitDelay, exitDelay + EXIT_DUR], [0, 1], Easing.in(Easing.exp));
  const exitScale = ci(exitP, [0, 1], [1, 0.9]);
  const exitBlur = ci(exitP, [0, 1], [0, 22]);
  const exitOpacity = ci(exitP, [0.3, 1], [1, 0]);
  const exitY = ci(exitP, [0, 1], [0, 30]);

  // troca de slide dentro da célula: dissolve suave (opacidade conduz),
  // com uma variação sutil de escala — nunca um fade seco, mas também
  // sem exagero.
  const outP = ci(cyclePos, [fadeStart, fadeStart + FADE_WINDOW * 0.75], [0, 1], Easing.in(Easing.cubic));
  const inP = ci(cyclePos, [fadeStart + FADE_WINDOW * 0.3, CYCLE], [0, 1], Easing.out(Easing.cubic));

  const currentOpacity = 1 - ci(outP, [0.15, 1], [0, 1]);
  const currentScale = ci(outP, [0, 1], [1, 0.97]);

  const nextOpacity = ci(inP, [0, 0.85], [0, 1]);
  const nextScale = ci(inP, [0, 1], [1.03, 1]);

  const renderSlide = (slide: Slide, opacity: number, scale: number) => {
    const filename = PRODUCTS[slide.productIdx];
    const isBox = isBoxProduct(filename);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: slide.color,
          opacity,
          transform: `scale(${scale})`,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile(`uai-tofu/products/${filename}`)}
          style={
            isBox
              ? {
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  maxWidth: '92%',
                  maxHeight: '94%',
                  width: 'auto',
                  height: 'auto',
                  transform: `translate(-50%, -50%) scale(${breathe})`,
                  filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.3))',
                }
              : {
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: '112%',
                  height: '112%',
                  objectFit: 'cover',
                  transform: `translate(-50%, -50%) scale(${breathe})`,
                  filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.3))',
                }
          }
        />
      </div>
    );
  };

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
        transform: `scale(${entryScale * exitScale}) translateY(${exitY}px)`,
        filter: `blur(${entryBlur + exitBlur}px)`,
      }}
    >
      {renderSlide(current, currentOpacity, currentScale)}
      {fadeProgress > 0 ? renderSlide(next, nextOpacity, nextScale) : null}
    </div>
  );
};

const LogoCard: React.FC<{ frame: number }> = ({ frame }) => {
  const bgOpacity = ci(frame, [EXIT_START + 10, EXIT_START + 10 + 60], [0, 1]);
  // crescimento liso, sem overshoot/bounce — só aparece e cresce.
  const scale = ci(frame, [LOGO_START, LOGO_START + LOGO_SETTLE], [0, 1], Easing.out(Easing.cubic));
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
        }}
      />
    </AbsoluteFill>
  );
};

export const UaiTofuMosaicCycle: React.FC = () => {
  const frame = useCurrentFrame();

  const cells: React.ReactNode[] = [];
  let cellIdx = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      cells.push(
        <Cell key={cellIdx} frame={frame} row={row} col={col} cellIdx={cellIdx} />
      );
      cellIdx++;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: GREEN }}>
      {cells}
      <LogoCard frame={frame} />
    </AbsoluteFill>
  );
};
