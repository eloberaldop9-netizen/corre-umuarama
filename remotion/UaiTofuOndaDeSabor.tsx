import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// "UAI Tofu — Onda de Sabor": loop minimalista inspirado numa referência de
// anúncio com embalagem cravada no centro e um "marquee" tipográfico
// ondulado correndo atrás, trocando de cor em sincronia com a troca de
// produto (Frescal → Defumado → volta ao Frescal, loop perfeito).
// Três atos — Frescal → Defumado → Fatiado — cada um com sua própria cor
// de onda, em loop fechado (o 3º ato termina de volta exatamente no
// estado do frame 0).
const ACT_LEN = 204;
const NUM_ACTS = 3;

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 60;
export const DURATION = ACT_LEN * NUM_ACTS;

// Cores exatas do manual de marca.
const CREAM = '#FFFDF6';
const GOLD = '#FABF2B';
const GREEN = '#3B4D35';
const RED = '#CC2419';

const clampCfg = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ci = (
  frame: number,
  range: [number, number],
  output: [number, number],
  easing?: (t: number) => number
) => interpolate(frame, range, output as number[], { easing, ...clampCfg });

const ACTS = [
  { src: 'uai-tofu/products/box-frescal.png', aspectRatio: 928 / 741, waveColor: GOLD },
  { src: 'uai-tofu/products/box-defumado.png', aspectRatio: 998 / 811, waveColor: GREEN },
  { src: 'uai-tofu/products/box-fatiado.png', aspectRatio: 967 / 754, waveColor: RED },
];

const ENTER_DUR = 24;
const EXIT_DUR = 20;

// Troca de cor das ondas — uma janela de 25 frames terminando exatamente
// em cada fronteira de ato (a última termina no limiar do loop, igual ao
// frame 0: sem salto de cor na emenda).
const COLOR_TRANSITION = 25;
const waveColor = (frame: number): string => {
  const actIndex = Math.min(NUM_ACTS - 1, Math.floor(frame / ACT_LEN));
  const boundary = (actIndex + 1) * ACT_LEN;
  const transitionStart = boundary - COLOR_TRANSITION;
  const current = ACTS[actIndex].waveColor;
  if (frame < transitionStart) return current;
  const next = ACTS[(actIndex + 1) % NUM_ACTS].waveColor;
  const t = ci(frame, [transitionStart, boundary], [0, 1], Easing.inOut(Easing.cubic));
  return interpolateColors(t, [0, 1], [current, next]);
};

const fontFamily = 'Lato';
const FontFace: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Lato';
      src: url('${staticFile('fonts/Lato-Regular-latin.woff2')}') format('woff2');
      font-weight: 400;
      font-style: normal;
      font-display: block;
    }
    @font-face {
      font-family: 'Lato';
      src: url('${staticFile('fonts/Lato-Black-latin.woff2')}') format('woff2');
      font-weight: 900;
      font-style: normal;
      font-display: block;
    }
  `}</style>
);

// Comparei lado a lado com a referência: a palavra lá preenche quase a
// largura toda sozinha (letras GRANDES, não tracking grande — o
// espaçamento entre elas é modesto) e as linhas ficam compactas, quase
// se tocando/cruzando (não com respiro limpo entre uma e outra). Fonte
// bem maior + linhas bem mais próximas resolve os dois.
const ROTATE_DEG = -14;
const FONT_SIZE = 132;
const WORD = 'PROTEÍNA';
const LETTER_SPACING = 16;
const WORD_GAP = 55;
const ROW_H = FONT_SIZE * 1.22;
const BLOCK_W = WIDTH * 1.9;
const BLOCK_H = HEIGHT * 1.5;
const ROWS = Math.ceil(BLOCK_H / ROW_H) + 2;
// estimativa grosseira da largura renderizada de uma ocorrência (glifos +
// tracking) — só usada pra saber quantas repetições cabem no bloco.
const CHARS = WORD.length;
const EST_GLYPH_W = FONT_SIZE * 0.66;
const UNIT_W = CHARS * EST_GLYPH_W + (CHARS - 1) * LETTER_SPACING + WORD_GAP;

// Rastreei pixel a pixel várias letras da mesma linha ao longo de um ato
// inteiro da referência: elas se movem TODAS JUNTAS (mesma fase, sem
// defasagem entre letras — nada de arco/curva por letra) e NÃO deslizam
// numa direção só feito marquee — oscilam de vai-e-vem (senoide),
// amplitude pequena (~24px) e período de ~1.7s. É só o bloco inteiro,
// já rotacionado, balançando de leve pros lados.
const OSC_AMPLITUDE_PX = 24;
const OSC_CYCLES = 6; // 6 ciclos completos nos 612 frames do loop = ~1,7s por ciclo, igual à medição
const OSC_SPEED = (Math.PI * 2 * OSC_CYCLES) / DURATION;

const WaveRow: React.FC<{ row: number; color: string }> = ({ row, color }) => {
  const count = Math.ceil(BLOCK_W / UNIT_W) + 2;

  return (
    <div
      style={{
        position: 'absolute',
        top: row * ROW_H,
        left: 0,
        width: BLOCK_W,
        display: 'flex',
        flexWrap: 'nowrap',
        whiteSpace: 'nowrap',
        fontFamily,
        fontWeight: 900,
        fontSize: FONT_SIZE,
        letterSpacing: LETTER_SPACING,
        color,
      }}
    >
      {[...Array(count)].map((_, i) => (
        <span key={i} style={{ marginRight: WORD_GAP, whiteSpace: 'nowrap' }}>
          {WORD}
        </span>
      ))}
    </div>
  );
};

const Waves: React.FC<{ frame: number }> = ({ frame }) => {
  const color = waveColor(frame);
  const osc = Math.sin(frame * OSC_SPEED) * OSC_AMPLITUDE_PX;

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - BLOCK_W) / 2,
        top: (HEIGHT - BLOCK_H) / 2,
        width: BLOCK_W,
        height: BLOCK_H,
        transform: `rotate(${ROTATE_DEG}deg) translateX(${osc}px)`,
      }}
    >
      {[...Array(ROWS)].map((_, row) => (
        <WaveRow key={row} row={row} color={color} />
      ))}
    </div>
  );
};

// "coma sua" entra deslizando da esquerda (com motion blur) a cada ato,
// segura parado e nítido, e sai rápido pela esquerda de novo — a mesma
// coreografia se repete em todos os atos (calculada a partir da posição
// local dentro do ato corrente).
const HOOK_ENTER_START = 10;
const HOOK_ENTER_END = 26;
const HOOK_EXIT_START = ACT_LEN - 18;
const HOOK_EXIT_END = ACT_LEN - 4;

const Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const localFrame = frame % ACT_LEN;
  const enterP = ci(localFrame, [HOOK_ENTER_START, HOOK_ENTER_END], [0, 1], Easing.out(Easing.cubic));
  const exitP = ci(localFrame, [HOOK_EXIT_START, HOOK_EXIT_END], [0, 1], Easing.in(Easing.cubic));
  const x = ci(enterP, [0, 1], [-300, 0]) + ci(exitP, [0, 1], [0, -300]);
  const opacity = enterP * (1 - exitP);
  const blur = ci(enterP, [0, 1], [8, 0]) + ci(exitP, [0, 1], [0, 8]);

  return (
    <div style={{ position: 'absolute', top: '7%', left: '9%', transform: `translateX(${x}px)`, opacity, filter: `blur(${blur}px)` }}>
      <div
        style={{
          position: 'absolute',
          inset: -16,
          background: CREAM,
          opacity: 0.88,
          borderRadius: 10,
        }}
      />
      <div
        style={{
          position: 'relative',
          fontFamily,
          fontWeight: 900,
          fontSize: 88,
          letterSpacing: -1,
          color: GREEN,
        }}
      >
        coma sua
      </div>
    </div>
  );
};

const ProductHero: React.FC<{
  frame: number;
  fps: number;
  src: string;
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
  aspectRatio: number; // height / width
}> = ({ frame, fps, src, enterStart, enterEnd, exitStart, exitEnd, aspectRatio }) => {
  const enterSp = spring({
    frame: Math.max(0, frame - enterStart),
    fps,
    durationInFrames: enterEnd - enterStart,
    config: { damping: 12, mass: 0.9, stiffness: 140 },
  });
  const enterScale = ci(enterSp, [0, 1], [0, 1]);
  const enterOpacity = ci(frame, [enterStart, enterStart + 10], [0, 1]);

  const exitP = ci(frame, [exitStart, exitEnd], [0, 1], Easing.in(Easing.back(1.7)));
  const exitScale = ci(exitP, [0, 1], [1, 0]);
  const exitOpacity = ci(exitP, [0.4, 1], [1, 0]);

  const visible = frame >= enterStart && frame < exitEnd;
  if (!visible) return null;

  const scale = frame < exitStart ? enterScale : enterScale * exitScale;
  const opacity = frame < exitStart ? enterOpacity : enterOpacity * exitOpacity;

  const floatStart = enterEnd;
  const float = frame > floatStart ? Math.sin((frame - floatStart) * 0.05) * 4 : 0;

  const widthPx = 520;
  const heightPx = widthPx * aspectRatio;

  return (
    <Img
      src={src}
      style={{
        position: 'absolute',
        left: WIDTH / 2 - widthPx / 2,
        top: HEIGHT / 2 - heightPx / 2 + float,
        width: widthPx,
        height: heightPx,
        objectFit: 'contain',
        transform: `scale(${scale})`,
        opacity,
        filter: 'drop-shadow(0px 25px 35px rgba(59,77,53,0.18))',
      }}
    />
  );
};

export const UaiTofuOndaDeSabor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <FontFace />
      <Waves frame={frame} />
      <Hook frame={frame} />
      {ACTS.map((act, i) => {
        const actStart = i * ACT_LEN;
        return (
          <ProductHero
            key={act.src}
            frame={frame}
            fps={fps}
            src={staticFile(act.src)}
            enterStart={actStart}
            enterEnd={actStart + ENTER_DUR}
            exitStart={actStart + ACT_LEN - EXIT_DUR}
            exitEnd={actStart + ACT_LEN}
            aspectRatio={act.aspectRatio}
          />
        );
      })}
      <Img
        src={staticFile('uai-tofu/logo.png')}
        style={{
          position: 'absolute',
          bottom: '6%',
          right: '8%',
          width: 110,
          height: 110 * (1264 / 1549),
        }}
      />
    </AbsoluteFill>
  );
};
