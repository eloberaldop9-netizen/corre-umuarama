import React from 'react';
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Edição da entrevista da Marina Dias: o vídeo real (fonte entregue pelo
// cliente) com dois cards de abertura na identidade visual UAI Tofu
// sobrepostos nos primeiros segundos — sem legendas (o cliente faz isso
// depois). Dois elementos, cada um com sua própria entrada/saída:
//  1) Título no topo: a data + o que ela marca.
//  2) Selo de identificação (lower third): nome + modalidade.
// O vídeo fonte fica em public/marina-dias/source.mov só para este
// render (não é um asset de marca reutilizável, então não deve ser
// commitado junto com o resto do repositório).
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 24;
export const DURATION = 2350; // duração real da fonte (97.92s a 24fps)

const RED = '#CC2419';
const YELLOW = '#FBBD3C';
const CREAM = '#FFFDF6';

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

const TITLE_START = 2;
const TITLE_FADE_IN = 12;
const TITLE_HOLD_END = 110;
const TITLE_FADE_OUT = 18;

const NAME_START = 20;
const NAME_FADE_IN = 12;
const NAME_HOLD_END = 160;
const NAME_FADE_OUT = 20;

// Título no topo: data + ocasião, sobre um véu escuro suave (pra ficar
// legível em qualquer fundo) com um tick amarelo de assinatura da marca.
const TitleCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame: Math.max(0, frame - TITLE_START), fps, config: { damping: 16, mass: 0.8, stiffness: 120 } });
  const translateY = interpolate(s, [0, 1], [-36, 0] as number[]);
  const blur = interpolate(frame, [TITLE_START, TITLE_START + TITLE_FADE_IN], [8, 0] as number[], clampCfg);
  const opacity = interpolate(
    frame,
    [TITLE_START, TITLE_START + TITLE_FADE_IN, TITLE_HOLD_END, TITLE_HOLD_END + TITLE_FADE_OUT],
    [0, 1, 1, 0] as number[],
    clampCfg
  );
  const scrimOpacity = interpolate(
    frame,
    [TITLE_START, TITLE_START + TITLE_FADE_IN, TITLE_HOLD_END, TITLE_HOLD_END + TITLE_FADE_OUT],
    [0, 0.55, 0.55, 0] as number[],
    clampCfg
  );

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 420,
          opacity: scrimOpacity,
          background: 'linear-gradient(to bottom, rgba(10,10,8,0.85) 0%, rgba(10,10,8,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          opacity,
          filter: `blur(${blur}px)`,
          transform: `translateY(${translateY}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ width: 58, height: 6, borderRadius: 3, background: YELLOW, marginBottom: 20 }} />
        <div
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 64,
            letterSpacing: 1,
            color: CREAM,
            textShadow: '0 2px 10px rgba(0,0,0,0.4)',
          }}
        >
          3 DE DEZEMBRO
        </div>
        <div
          style={{
            marginTop: 10,
            maxWidth: 880,
            textAlign: 'center',
            fontFamily,
            fontWeight: 700,
            fontSize: 27,
            letterSpacing: 1.6,
            lineHeight: 1.3,
            color: CREAM,
            textShadow: '0 2px 8px rgba(0,0,0,0.45)',
          }}
        >
          DIA INTERNACIONAL DAS PESSOAS COM DEFICIÊNCIA
        </div>
      </div>
    </>
  );
};

// Selo de identificação (lower third): nome + modalidade, entrando
// deslizando da esquerda — mesma linguagem (vermelho + tick amarelo)
// usada no resto da marca.
const NameCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame: Math.max(0, frame - NAME_START), fps, config: { damping: 15, mass: 0.85, stiffness: 140 } });
  const translateX = interpolate(s, [0, 1], [-70, 0] as number[], {
    ...clampCfg,
  });
  const scaleX = interpolate(s, [0, 1], [0.86, 1] as number[]);
  const opacity = interpolate(
    frame,
    [NAME_START, NAME_START + NAME_FADE_IN, NAME_HOLD_END, NAME_HOLD_END + NAME_FADE_OUT],
    [0, 1, 1, 0] as number[],
    clampCfg
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 1220,
        opacity,
        transform: `translateX(${translateX}px) scaleX(${scaleX})`,
        transformOrigin: 'left center',
        display: 'flex',
        alignItems: 'stretch',
      }}
    >
      <div style={{ width: 10, background: YELLOW }} />
      <div
        style={{
          background: RED,
          padding: '22px 36px 24px 26px',
          borderTopRightRadius: 14,
          borderBottomRightRadius: 14,
          boxShadow: '0 12px 28px rgba(0,0,0,0.28)',
        }}
      >
        <div style={{ fontFamily, fontWeight: 900, fontSize: 44, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
          <span style={{ color: YELLOW }}>UAI</span>
          <span style={{ color: CREAM }}>Tleta Marina Dias</span>
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily,
            fontWeight: 700,
            fontSize: 23,
            letterSpacing: 1.4,
            color: 'rgba(255,253,246,0.88)',
            whiteSpace: 'nowrap',
          }}
        >
          PARATLETA BRASILEIRA DE PARAESCALADA
        </div>
      </div>
    </div>
  );
};

export const MarinaDiasEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <FontFace />
      <OffthreadVideo src={staticFile('marina-dias/source.mov')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <TitleCard frame={frame} fps={fps} />
      <NameCard frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
