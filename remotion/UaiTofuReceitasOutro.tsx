import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Overlay "Mais receitas no nosso site" — pra sobrepor em cima da imagem/
// vídeo da receita num editor (CapCut, Premiere etc.) via chroma key: o
// fundo é um verde puro de croma (não a cor da marca), liso e sem
// textura/sombra, pra remover limpo. Selo da logo, chamada em kinetic
// typography (palavra por palavra) e um mockup de navegador com o
// cursor clicando na lupa da barra de endereço. Composição independente
// (não depende de nenhum vídeo real).
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 60;
export const DURATION = 360;

// Verde de croma puro — propositalmente NÃO é o verde da marca (que é
// escuro/dessaturado e não chaveia bem). Mantenha liso, sem gradiente
// nem ruído, pra remover certinho no chroma key.
const CHROMA_GREEN = '#00B140';
const ACCENT = '#FFD23F';
const CREAM = '#FFFDF6';
const RED = '#CC2419';

const clampCfg = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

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

const CENTER_X = WIDTH / 2;
const LOGO_CY = 430;
const LOGO_D = 340;
const LOGO_RATIO = 1264 / 1549;

const LOGO_START = 5;
const HEADLINE_START = 40;
const WORD_STAGGER = 6;
const BROWSER_START = 115;
const CURSOR_START = 150;
const CURSOR_MOVE_END = 185;
const CLICK_FRAME = 185;
const LOAD_START = 193;
const IDLE_START = 235;

const LogoSeal: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame: Math.max(0, frame - LOGO_START), fps, config: { damping: 12, mass: 0.85, stiffness: 120 } });
  const scale = interpolate(s, [0, 1], [0, 1] as number[]);
  const opacity = interpolate(frame, [LOGO_START, LOGO_START + 10], [0, 1] as number[], clampCfg);
  const idle = frame > IDLE_START ? Math.sin((frame - IDLE_START) * 0.035) * 0.014 : 0;
  const finalScale = scale + idle;
  const d = LOGO_D * finalScale;
  const logoW = d * 0.64;
  const logoH = logoW * LOGO_RATIO;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: CENTER_X - d / 2,
          top: LOGO_CY - d / 2,
          width: d,
          height: d,
          borderRadius: '50%',
          background: CREAM,
          opacity,
        }}
      />
      <Img
        src={staticFile('uai-tofu/logo.png')}
        style={{
          position: 'absolute',
          left: CENTER_X - logoW / 2,
          top: LOGO_CY - logoH / 2,
          width: logoW,
          height: logoH,
          opacity,
        }}
      />
    </>
  );
};

// Palavras com stagger — cada uma com seu próprio spring, não é só um
// fade da frase inteira. Agrupadas em "unidades" que nunca podem quebrar
// linha entre si (ex: "procê cozinhar!" sempre junto), igual ao ajuste
// já feito pro "UAI Tofu" no outro vídeo.
const LINE_GROUPS: { words: string[]; color: string }[] = [
  { words: ['Mais'], color: CREAM },
  { words: ['receitas'], color: CREAM },
  { words: ['no'], color: CREAM },
  { words: ['nosso'], color: CREAM },
  { words: ['site,'], color: CREAM },
  { words: ['procê', 'cozinhar!'], color: ACCENT },
];

const WORD_FONT_SIZE = 72;

const Word: React.FC<{ frame: number; fps: number; start: number; text: string; color: string }> = ({
  frame,
  fps,
  start,
  text,
  color,
}) => {
  const s = spring({ frame: Math.max(0, frame - start), fps, config: { damping: 13, mass: 0.7, stiffness: 180 } });
  const scale = interpolate(s, [0, 1], [0.55, 1] as number[]);
  const translateY = interpolate(s, [0, 1], [26, 0] as number[]);
  const opacity = interpolate(frame, [start, start + 10], [0, 1] as number[], clampCfg);

  return (
    <span
      style={{
        display: 'inline-block',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        fontFamily,
        fontWeight: 900,
        fontSize: WORD_FONT_SIZE,
        lineHeight: 1.28,
        color,
      }}
    >
      {text}
    </span>
  );
};

const Headline: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  let wordIndex = 0;
  return (
    <div
      style={{
        position: 'absolute',
        top: 630,
        left: 0,
        right: 0,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        columnGap: 22,
        rowGap: 6,
        padding: '0 64px',
        textAlign: 'center',
      }}
    >
      {LINE_GROUPS.map((group, gi) => (
        <span key={gi} style={{ display: 'inline-flex', whiteSpace: 'nowrap', columnGap: 22 }}>
          {group.words.map((w, wi) => {
            const i = wordIndex++;
            return (
              <Word
                key={wi}
                frame={frame}
                fps={fps}
                start={HEADLINE_START + i * WORD_STAGGER}
                text={w}
                color={group.color}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
};

const CURSOR_PATH = 'M3 2 L3 16 L7 13 L9.2 19 L11.3 18.2 L9.1 12.3 L15 12.3 Z';

// Mockup de navegador: barra de topo com as bolinhas, barra de endereço
// com a URL, e a lupa de pesquisa sendo clicada pelo cursor.
const BrowserMock: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame: Math.max(0, frame - BROWSER_START), fps, config: { damping: 16, mass: 0.85, stiffness: 120 } });
  const scale = interpolate(s, [0, 1], [0.9, 1] as number[]);
  const opacity = interpolate(frame, [BROWSER_START, BROWSER_START + 16], [0, 1] as number[], clampCfg);

  const winW = 860;
  const winH = 300;
  const winLeft = CENTER_X - winW / 2;
  const winTop = 980;

  const topBarH = 56;
  const addrBarH = 64;
  // coordenadas RELATIVAS ao contêiner da janela (que já é a origem
  // absoluta em winLeft/winTop) — os elementos da lupa/cursor são filhos
  // desse mesmo contêiner, então não somamos winLeft/winTop de novo aqui.
  const addrLeft = 24;
  const addrTop = topBarH + 16;
  const addrW = winW - 48;
  const searchCx = addrLeft + addrW - 34;
  const searchCy = addrTop + addrBarH / 2;

  // cursor: entra parado perto do canto, desliza até a lupa, "clica"
  const moveT = interpolate(frame, [CURSOR_START, CURSOR_MOVE_END], [0, 1] as number[], {
    ...clampCfg,
    easing: Easing.inOut(Easing.cubic),
  });
  const cursorStartX = searchCx + 170;
  const cursorStartY = searchCy + 150;
  const cursorX = interpolate(moveT, [0, 1], [cursorStartX, searchCx + 7] as number[]);
  const cursorY = interpolate(moveT, [0, 1], [cursorStartY, searchCy + 7] as number[]);
  const cursorOpacity = interpolate(frame, [CURSOR_START, CURSOR_START + 10], [0, 1] as number[], clampCfg);

  const clickPulse = interpolate(
    frame,
    [CLICK_FRAME, CLICK_FRAME + 6, CLICK_FRAME + 14],
    [1, 0.82, 1] as number[],
    clampCfg
  );
  const searchGlow = interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 8, CLICK_FRAME + 40], [0, 1, 0.35] as number[], clampCfg);
  const rippleT = interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 26], [0, 1] as number[], clampCfg);
  const rippleOpacity = interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 4, CLICK_FRAME + 26], [0, 0.55, 0] as number[], clampCfg);

  const loadOpacity = interpolate(frame, [LOAD_START, LOAD_START + 14], [0, 1] as number[], clampCfg);
  const bar1W = interpolate(frame, [LOAD_START, LOAD_START + 20], [0, 1] as number[], {
    ...clampCfg,
    easing: Easing.out(Easing.cubic),
  });
  const bar2W = interpolate(frame, [LOAD_START + 8, LOAD_START + 30], [0, 1] as number[], {
    ...clampCfg,
    easing: Easing.out(Easing.cubic),
  });
  const bar3W = interpolate(frame, [LOAD_START + 16, LOAD_START + 40], [0, 1] as number[], {
    ...clampCfg,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ position: 'absolute', left: winLeft, top: winTop, width: winW, height: winH, opacity, transform: `scale(${scale})`, transformOrigin: 'center' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 24,
          background: '#F4F2EC',
          border: '3px solid rgba(0,0,0,0.12)',
          overflow: 'hidden',
        }}
      >
        {/* barra de topo */}
        <div style={{ height: topBarH, background: '#E4E1D8', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 9 }}>
          <div style={{ width: 13, height: 13, borderRadius: '50%', background: '#FF5F57' }} />
          <div style={{ width: 13, height: 13, borderRadius: '50%', background: '#FFBD2E' }} />
          <div style={{ width: 13, height: 13, borderRadius: '50%', background: '#28C840' }} />
        </div>

        {/* barra de endereço */}
        <div
          style={{
            position: 'absolute',
            left: 24,
            top: topBarH + 16,
            width: addrW,
            height: addrBarH,
            borderRadius: addrBarH / 2,
            background: '#FFFFFF',
            border: '1px solid rgba(0,0,0,0.08)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
          }}
        >
          <span style={{ fontFamily, fontWeight: 700, fontSize: 27, color: '#2B2B2B' }}>www.uaitofu.com.br</span>
        </div>

        {/* esqueleto de "carregando" na área de conteúdo */}
        <div style={{ position: 'absolute', left: 46, top: topBarH + addrBarH + 48, right: 46, opacity: loadOpacity }}>
          <div style={{ height: 14, borderRadius: 7, background: 'rgba(24,61,36,0.16)', width: `${bar1W * 78}%`, marginBottom: 14 }} />
          <div style={{ height: 14, borderRadius: 7, background: 'rgba(24,61,36,0.16)', width: `${bar2W * 58}%`, marginBottom: 14 }} />
          <div style={{ height: 14, borderRadius: 7, background: 'rgba(24,61,36,0.16)', width: `${bar3W * 68}%` }} />
        </div>
      </div>

      {/* lupa de pesquisa, dentro da barra de endereço */}
      <svg
        width={44}
        height={44}
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          left: searchCx - 22,
          top: searchCy - 22,
          transform: `scale(${clickPulse})`,
          filter: searchGlow > 0 ? `drop-shadow(0 0 ${searchGlow * 10}px ${ACCENT})` : undefined,
        }}
      >
        <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke={RED} strokeWidth="2.2" />
        <line x1="15.2" y1="15.2" x2="20.5" y2="20.5" stroke={RED} strokeWidth="2.4" strokeLinecap="round" />
      </svg>

      {/* ripple do clique */}
      <div
        style={{
          position: 'absolute',
          left: searchCx - 22 - rippleT * 18,
          top: searchCy - 22 - rippleT * 18,
          width: 44 + rippleT * 36,
          height: 44 + rippleT * 36,
          borderRadius: '50%',
          border: `2px solid ${ACCENT}`,
          opacity: rippleOpacity,
        }}
      />

      {/* cursor */}
      <svg width={24} height={24} viewBox="0 0 24 24" style={{ position: 'absolute', left: cursorX, top: cursorY, opacity: cursorOpacity }}>
        <path d={CURSOR_PATH} fill={CREAM} stroke="#1a1a1a" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export const UaiTofuReceitasOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: CHROMA_GREEN }}>
      <FontFace />
      <LogoSeal frame={frame} fps={fps} />
      <Headline frame={frame} fps={fps} />
      <BrowserMock frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
