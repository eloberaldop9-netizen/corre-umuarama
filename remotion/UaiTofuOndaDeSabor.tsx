import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// "UAI Tofu — Onda de Sabor": loop minimalista inspirado numa referência de
// anúncio com embalagem cravada no centro e um "marquee" tipográfico
// ondulado correndo atrás, trocando de cor em sincronia com a troca de
// produto (Frescal → Defumado → volta ao Frescal, loop perfeito).
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 60;
export const DURATION = 408;

// Cores exatas do manual de marca.
const CREAM = '#FFFDF6';
const GOLD = '#FABF2B';
const GREEN = '#3B4D35';

const clampCfg = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ci = (
  frame: number,
  range: [number, number],
  output: [number, number],
  easing?: (t: number) => number
) => interpolate(frame, range, output as number[], { easing, ...clampCfg });

// Ato 1 (Frescal): 0–204 · Ato 2 (Defumado): 204–408
const ACT1_ENTER_END = 24;
const ACT1_EXIT_START = 184;
const ACT1_EXIT_END = 204;
const ACT2_ENTER_END = 228;
const ACT2_EXIT_START = 388;

// Troca de cor das ondas — janelas fechadas dentro do próprio loop (a
// última transição termina exatamente em GOLD no último frame, que é o
// mesmo valor com que o frame 0 começa: loop sem salto de cor).
const WAVE_TO_GREEN_START = 184;
const WAVE_TO_GREEN_END = 209;
const WAVE_TO_GOLD_START = 388;
const WAVE_TO_GOLD_END = DURATION;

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

const waveColor = (frame: number): string => {
  if (frame < WAVE_TO_GREEN_START) return GOLD;
  if (frame < WAVE_TO_GREEN_END) {
    const t = ci(frame, [WAVE_TO_GREEN_START, WAVE_TO_GREEN_END], [0, 1], Easing.inOut(Easing.cubic));
    return interpolateColors(t, [0, 1], [GOLD, GREEN]);
  }
  if (frame < WAVE_TO_GOLD_START) return GREEN;
  const t = ci(frame, [WAVE_TO_GOLD_START, WAVE_TO_GOLD_END], [0, 1], Easing.inOut(Easing.cubic));
  return interpolateColors(t, [0, 1], [GREEN, GOLD]);
};

const ROWS = 6;
const ROW_SPACING = 254;
const WAVES_START_Y = 260;
const FONT_SIZE = 108;
const WORD = 'PROTEÍNA';
const REPEATS = 6; // ocorrências da palavra desenhadas ao longo do arco
const REPEAT_UNIT_PX = 640; // comprimento (em px de percurso do path) de cada ocorrência — fixo via textLength, pra o scroll fechar o loop sem precisar medir a fonte
const PERIOD = 860; // "comprimento de onda" do arco
const AMPLITUDE = 110;
const PATH_MARGIN = 900; // o path começa/termina bem fora da tela
const PATH_START_X = -PATH_MARGIN;
const PATH_END_X = WIDTH + PATH_MARGIN;
const SAMPLES_PER_PERIOD = 24;

// Caminho ondulado real (não é texto reto bobando) — amostra uma senoide
// em muitos pontos e une com segmentos retos curtos o bastante pra
// parecer uma curva lisa; o <textPath> então deita cada letra em cima
// dela, exatamente como a referência (texto literalmente curvado).
const buildWavePath = (y: number, phase: number): string => {
  const totalSpan = PATH_END_X - PATH_START_X;
  const steps = Math.ceil((totalSpan / PERIOD) * SAMPLES_PER_PERIOD);
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = PATH_START_X + (totalSpan * i) / steps;
    const yy = y + AMPLITUDE * Math.sin(((x - PATH_START_X) / PERIOD) * Math.PI * 2 + phase);
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yy.toFixed(1)}`);
  }
  return points.join(' ');
};

const WaveRow: React.FC<{ frame: number; row: number; color: string }> = ({ frame, row, color }) => {
  const rowY = WAVES_START_Y + row * ROW_SPACING;
  const phase = (row * Math.PI * 2) / ROWS;
  const dir = row % 2 === 0 ? -1 : 1;
  const offset = dir * (frame / DURATION) * REPEAT_UNIT_PX;
  const pathId = `wave-path-${row}`;
  const pathD = buildWavePath(rowY, phase);
  const repeated = Array.from({ length: REPEATS }, () => WORD).join('   ');

  return (
    <React.Fragment>
      <defs>
        <path id={pathId} d={pathD} />
      </defs>
      <text fontFamily={fontFamily} fontWeight={900} fontSize={FONT_SIZE} letterSpacing={4} fill={color}>
        <textPath
          href={`#${pathId}`}
          startOffset={offset}
          textLength={REPEATS * REPEAT_UNIT_PX}
          lengthAdjust="spacing"
        >
          {repeated}
        </textPath>
      </text>
    </React.Fragment>
  );
};

const Waves: React.FC<{ frame: number }> = ({ frame }) => {
  const color = waveColor(frame);

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: 'absolute', left: 0, top: 0 }}
    >
      {[...Array(ROWS)].map((_, row) => (
        <WaveRow key={row} frame={frame} row={row} color={color} />
      ))}
    </svg>
  );
};

const Hook: React.FC = () => (
  <div style={{ position: 'absolute', top: '8%', left: '8%' }}>
    <div
      style={{
        position: 'absolute',
        inset: -14,
        background: CREAM,
        opacity: 0.88,
        borderRadius: 10,
      }}
    />
    <div
      style={{
        position: 'relative',
        fontFamily,
        fontWeight: 700,
        fontSize: 54,
        color: GREEN,
      }}
    >
      coma sua
    </div>
  </div>
);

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
      <Hook />
      <ProductHero
        frame={frame}
        fps={fps}
        src={staticFile('uai-tofu/products/box-frescal.png')}
        enterStart={0}
        enterEnd={ACT1_ENTER_END}
        exitStart={ACT1_EXIT_START}
        exitEnd={ACT1_EXIT_END}
        aspectRatio={928 / 741}
      />
      <ProductHero
        frame={frame}
        fps={fps}
        src={staticFile('uai-tofu/products/box-defumado.png')}
        enterStart={ACT1_EXIT_END}
        enterEnd={ACT2_ENTER_END}
        exitStart={ACT2_EXIT_START}
        exitEnd={DURATION}
        aspectRatio={998 / 811}
      />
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
