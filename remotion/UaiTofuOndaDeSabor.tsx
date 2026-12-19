import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// "UAI Tofu — Onda de Sabor": mecânica de SVG <textPath> sobre uma curva S
// fixa — o texto desliza SOBRE a curva (startOffset animado), não em
// linha reta e sem ondulação contínua no hold. Três atos (Frescal →
// Defumado → Fatiado) em loop fechado de 180 frames cada.
const ACT_LEN = 180;
const NUM_ACTS = 3;
const CYCLE_REPEATS = 1; // uma volta pelos 3 produtos antes do fechamento
const TOTAL_SLOTS = NUM_ACTS * CYCLE_REPEATS;
const MAIN_DURATION = ACT_LEN * TOTAL_SLOTS;

// Fechamento: frase + logo crescendo, fora do loop (vídeo tem um fim).
const CLOSING_TEXT_DUR = 150;
const CLOSING_LOGO_DUR = 160;

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 60;
export const DURATION = MAIN_DURATION + CLOSING_TEXT_DUR + CLOSING_LOGO_DUR;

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

// Cada ato tem seu próprio par gancho+palavra: "coma sua PROTEÍNA" /
// "coma seu UAI TOFU" (o 3º ato repete o 1º par).
const ACTS = [
  { src: 'uai-tofu/products/box-frescal.png', aspectRatio: 928 / 741, color: GOLD, word: 'PROTEÍNA', hook: 'coma sua' },
  { src: 'uai-tofu/products/box-defumado.png', aspectRatio: 998 / 811, color: GREEN, word: 'UAI TOFU', hook: 'coma seu' },
  { src: 'uai-tofu/products/box-fatiado.png', aspectRatio: 967 / 754, color: RED, word: 'PROTEÍNA', hook: 'coma sua' },
];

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

// ---- Curva fixa (linhas empilhadas) ----------------------------------------
const ROWS = 6;
const ROW_TOP = 430;
const ROW_BOTTOM = 1660;
const ROW_SPACING = (ROW_BOTTOM - ROW_TOP) / (ROWS - 1);
const FONT_SIZE = 118;
const LETTER_SPACING = 6;

const PATH_X0 = -1200;
const PATH_X1 = 2280;
const WAVELENGTH = 1100;
const AMPLITUDE = 35;
const SAMPLES = 120;

// path estático em S contínuo — não muda com o frame, só a posição do
// texto sobre ele (via startOffset) anima.
const buildWavePath = (): string => {
  const span = PATH_X1 - PATH_X0;
  const pts: string[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const x = PATH_X0 + (span * i) / SAMPLES;
    const y = AMPLITUDE * Math.sin(((x - PATH_X0) / WAVELENGTH) * Math.PI * 2);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};
const WAVE_PATH_D = buildWavePath();

// Transição: nos primeiros 60 frames de CADA ato, o texto do ato anterior
// é empurrado pra fora da curva enquanto o novo entra e assenta no centro
// (50%). No resto do ato (hold), ambos ficam parados — o antigo já fora
// da tela, o novo centralizado.
const TRANSITION_DUR = 60;

// Abertura do vídeo: a tela começa em branco, "coma sua" aparece sozinho
// primeiro, e só DEPOIS o texto de fundo ("PROTEÍNA") é revelado — como
// se estivesse sendo escrito — em vez de entrar deslizando como nas
// trocas de produto seguintes.
const INTRO_TYPE_START = 55;
const INTRO_TYPE_DUR = 70;

const WaveRow: React.FC<{ row: number; frame: number }> = ({ row, frame }) => {
  const pathId = `wave-path-${row}`;
  const clipId = `wave-clip-${row}`;
  const slot = Math.min(TOTAL_SLOTS - 1, Math.floor(frame / ACT_LEN));
  const localFrame = frame - slot * ACT_LEN;
  const actIndex = slot % NUM_ACTS;
  const prevIndex = (slot - 1 + TOTAL_SLOTS) % TOTAL_SLOTS % NUM_ACTS;

  // respiração bem sutil no hold — pra não ficar "congelado" sem perder a
  // leitura de "parado" que a referência pede.
  const breathe = Math.sin(frame * 0.02 + row * 0.4) * 3;

  if (slot === 0) {
    const revealP = ci(
      localFrame,
      [INTRO_TYPE_START, INTRO_TYPE_START + INTRO_TYPE_DUR],
      [0, 1],
      Easing.inOut(Easing.cubic)
    );
    return (
      <React.Fragment>
        <defs>
          <path id={pathId} d={WAVE_PATH_D} />
          <clipPath id={clipId}>
            <rect x={0} y={-160} width={WIDTH * revealP} height={320} />
          </clipPath>
        </defs>
        <g transform={`translate(0, ${breathe})`} clipPath={`url(#${clipId})`}>
          <text
            style={{ fontFamily, fontWeight: 900, fontSize: FONT_SIZE, letterSpacing: LETTER_SPACING }}
            fill={ACTS[actIndex].color}
          >
            <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
              {ACTS[actIndex].word}
            </textPath>
          </text>
        </g>
      </React.Fragment>
    );
  }

  const isEvenGroup = row % 2 === 0; // linhas 0,2,4,6 — spec chama de "ímpares"
  const sideIn = isEvenGroup ? 18 : 82;
  const sideOut = isEvenGroup ? 82 : 18;

  const t = ci(localFrame, [0, TRANSITION_DUR], [0, 1], Easing.inOut(Easing.cubic));
  const incomingOffset = interpolate(t, [0, 1], [sideIn, 50]);
  const outgoingOffset = interpolate(t, [0, 1], [50, sideOut]);

  return (
    <React.Fragment>
      <defs>
        <path id={pathId} d={WAVE_PATH_D} />
      </defs>
      <g transform={`translate(0, ${breathe})`}>
        <text
          style={{ fontFamily, fontWeight: 900, fontSize: FONT_SIZE, letterSpacing: LETTER_SPACING }}
          fill={ACTS[prevIndex].color}
        >
          <textPath href={`#${pathId}`} startOffset={`${outgoingOffset}%`} textAnchor="middle">
            {ACTS[prevIndex].word}
          </textPath>
        </text>
        <text
          style={{ fontFamily, fontWeight: 900, fontSize: FONT_SIZE, letterSpacing: LETTER_SPACING }}
          fill={ACTS[actIndex].color}
        >
          <textPath href={`#${pathId}`} startOffset={`${incomingOffset}%`} textAnchor="middle">
            {ACTS[actIndex].word}
          </textPath>
        </text>
      </g>
    </React.Fragment>
  );
};

const Waves: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: 'absolute', left: 0, top: 0 }}>
    {[...Array(ROWS)].map((_, row) => (
      <g key={row} transform={`translate(0, ${ROW_TOP + row * ROW_SPACING})`}>
        <WaveRow row={row} frame={frame} />
      </g>
    ))}
  </svg>
);

// ---- "coma seu" (entra/segura/sai, repete a cada ato) ---------------------
const HOOK_ENTER_START = 15;
const HOOK_ENTER_END = 35;
const HOOK_EXIT_START = ACT_LEN - 12;
const HOOK_EXIT_END = ACT_LEN;

const Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const slot = Math.min(TOTAL_SLOTS - 1, Math.floor(frame / ACT_LEN));
  const actIndex = slot % NUM_ACTS;
  const localFrame = frame % ACT_LEN;
  const enterP = ci(localFrame, [HOOK_ENTER_START, HOOK_ENTER_END], [0, 1], Easing.out(Easing.cubic));
  const exitP = ci(localFrame, [HOOK_EXIT_START, HOOK_EXIT_END], [0, 1], Easing.in(Easing.cubic));
  const x = ci(enterP, [0, 1], [-250, 0]) + ci(exitP, [0, 1], [0, -250]);
  const opacity = enterP * (1 - exitP);
  const blur = ci(enterP, [0, 1], [10, 0]) + ci(exitP, [0, 1], [0, 10]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 110,
        left: '50%',
        width: '100%',
        textAlign: 'center',
        transform: `translateX(calc(-50% + ${x}px))`,
        opacity,
        filter: `blur(${blur}px)`,
        fontFamily,
        fontWeight: 900,
        fontSize: FONT_SIZE,
        letterSpacing: LETTER_SPACING,
        color: GREEN,
      }}
    >
      {ACTS[actIndex].hook}
    </div>
  );
};

// ---- Produto no centro -----------------------------------------------------
const ProductHero: React.FC<{
  frame: number;
  fps: number;
  src: string;
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
  aspectRatio: number;
}> = ({ frame, fps, src, enterStart, enterEnd, exitStart, exitEnd, aspectRatio }) => {
  const enterSp = spring({
    frame: Math.max(0, frame - enterStart),
    fps,
    durationInFrames: enterEnd - enterStart,
    config: { damping: 14, mass: 0.9, stiffness: 200 },
  });
  const enterScale = ci(enterSp, [0, 1], [0, 1]);
  const enterOpacity = ci(frame, [enterStart, enterStart + 8], [0, 1]);

  const exitP = ci(frame, [exitStart, exitEnd], [0, 1], Easing.in(Easing.back(1.5)));
  const exitScale = ci(exitP, [0, 1], [1, 0]);
  const exitOpacity = ci(exitP, [0.4, 1], [1, 0]);

  const visible = frame >= enterStart && frame < exitEnd;
  if (!visible) return null;

  const scale = frame < exitStart ? enterScale : enterScale * exitScale;
  const opacity = frame < exitStart ? enterOpacity : enterOpacity * exitOpacity;

  // leve flutuação contínua no hold — tira o "congelado" sem virar bounce.
  const floatStart = enterEnd;
  const float = frame > floatStart ? Math.sin((frame - floatStart) * 0.045) * 6 : 0;

  const widthPx = 520;
  const heightPx = widthPx * aspectRatio;

  return (
    <Img
      src={src}
      style={{
        position: 'absolute',
        zIndex: 10,
        left: WIDTH / 2 - widthPx / 2,
        top: HEIGHT / 2 - heightPx / 2 + float,
        width: widthPx,
        height: heightPx,
        objectFit: 'contain',
        transform: `scale(${scale})`,
        opacity,
        filter: 'drop-shadow(0px 20px 30px rgba(0,0,0,0.12))',
      }}
    />
  );
};

// ---- Fechamento: frase + logo crescendo ------------------------------------
const CLOSING_SENTENCE = ['CUIDAR', 'DE', 'VOCÊ', 'NUNCA', 'FOI', 'TÃO', 'GOSTOSO.'];
const WORD_STAGGER = 4;
const WORD_DUR = 22;
const TEXT_EXIT_DUR = 40;
const TEXT_EXIT_START = CLOSING_TEXT_DUR - TEXT_EXIT_DUR;

const wordColor = (_word: string) => {
  return GREEN;
};

const ClosingText: React.FC<{ localFrame: number }> = ({ localFrame }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: 900,
        gap: '0.22em',
        fontFamily,
        fontWeight: 900,
        fontSize: 66,
        lineHeight: 1.25,
        textAlign: 'center',
      }}
    >
      {CLOSING_SENTENCE.map((word, i) => {
        const enterStart = i * WORD_STAGGER;
        const enterP = ci(localFrame, [enterStart, enterStart + WORD_DUR], [0, 1], Easing.out(Easing.cubic));
        const enterY = ci(localFrame, [enterStart, enterStart + WORD_DUR], [36, 0], Easing.out(Easing.cubic));
        const enterBlur = ci(localFrame, [enterStart, enterStart + WORD_DUR * 0.6], [10, 0]);

        const exitStart = TEXT_EXIT_START + i * 2;
        const exitP = ci(localFrame, [exitStart, exitStart + 16], [0, 1], Easing.in(Easing.exp));
        const exitY = interpolate(exitP, [0, 1], [0, -40]);
        const exitBlur = interpolate(exitP, [0, 1], [0, 18]);
        const exitScale = interpolate(exitP, [0, 1], [1, 0.95]);
        const exitOpacity = interpolate(exitP, [0.3, 1], [1, 0]);

        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: wordColor(word),
              opacity: enterP * exitOpacity,
              transform: `translateY(${enterY + exitY}px) scale(${exitScale})`,
              filter: `blur(${enterBlur + exitBlur}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  </AbsoluteFill>
);

const LogoClosing: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const bgOpacity = ci(localFrame, [0, 40], [0, 1]);
  const sp = spring({ frame: Math.max(0, localFrame - 20), fps, config: { damping: 13, mass: 0.9, stiffness: 150 } });
  const scale = ci(sp, [0, 1], [0, 1]);
  const opacity = ci(localFrame, [20, 34], [0, 1]);
  const continuedGrowth = ci(localFrame, [60, CLOSING_LOGO_DUR], [1, 1.22], Easing.inOut(Easing.cubic));
  const finalScale = scale * continuedGrowth;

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

export const UaiTofuOndaDeSabor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= MAIN_DURATION) {
    const closingFrame = frame - MAIN_DURATION;
    if (closingFrame < CLOSING_TEXT_DUR) {
      return (
        <AbsoluteFill style={{ backgroundColor: CREAM }}>
          <FontFace />
          <ClosingText localFrame={closingFrame} />
        </AbsoluteFill>
      );
    }
    return (
      <AbsoluteFill style={{ backgroundColor: CREAM }}>
        <FontFace />
        <LogoClosing localFrame={closingFrame - CLOSING_TEXT_DUR} fps={fps} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <FontFace />
      <Waves frame={frame} />
      <Hook frame={frame} />
      {[...Array(TOTAL_SLOTS)].map((_, slot) => {
        const act = ACTS[slot % NUM_ACTS];
        const actStart = slot * ACT_LEN;
        return (
          <ProductHero
            key={slot}
            frame={frame}
            fps={fps}
            src={staticFile(act.src)}
            enterStart={actStart + 10}
            enterEnd={actStart + 25}
            exitStart={actStart + ACT_LEN - 8}
            exitEnd={Math.min(actStart + ACT_LEN + 2, MAIN_DURATION)}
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
