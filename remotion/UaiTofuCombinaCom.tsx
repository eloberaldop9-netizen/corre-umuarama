import React from 'react';
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Edição do compilado "com o que combina seu UAI Tofu" — vídeo real (fonte
// entregue pelo cliente) com um card de abertura (a pergunta-gancho) e um
// de fechamento (a mensagem final + call-to-action), ambos na identidade
// visual UAI Tofu. Sem legendas. O vídeo fonte fica em
// public/uai-tofu-combina/source.mov só para este render (não é um asset
// de marca reutilizável).
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 24;
export const DURATION = 799; // duração real da fonte (33.3s a 24fps)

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

const OPEN_START = 2;
const OPEN_FADE_IN = 14;
const OPEN_HOLD_END = 85;
const OPEN_FADE_OUT = 16;

const CLOSE_START = 689;
const CLOSE_FADE_IN = 18;
// sem fade-out: segue até o vídeo acabar (frame DURATION)

// Card de abertura: a pergunta-gancho, centralizada, sobre um véu escuro
// que se adapta a qualquer fundo (a mesma lógica de scrim usada nos
// outros vídeos, só que no meio do quadro em vez de no topo).
const OpenCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame: Math.max(0, frame - OPEN_START), fps, config: { damping: 16, mass: 0.8, stiffness: 120 } });
  const scale = interpolate(s, [0, 1], [0.92, 1] as number[]);
  const blur = interpolate(frame, [OPEN_START, OPEN_START + OPEN_FADE_IN], [8, 0] as number[], clampCfg);
  const opacity = interpolate(
    frame,
    [OPEN_START, OPEN_START + OPEN_FADE_IN, OPEN_HOLD_END, OPEN_HOLD_END + OPEN_FADE_OUT],
    [0, 1, 1, 0] as number[],
    clampCfg
  );
  const scrimOpacity = interpolate(
    frame,
    [OPEN_START, OPEN_START + OPEN_FADE_IN, OPEN_HOLD_END, OPEN_HOLD_END + OPEN_FADE_OUT],
    [0, 0.6, 0.6, 0] as number[],
    clampCfg
  );

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 700,
          left: 0,
          right: 0,
          height: 520,
          opacity: scrimOpacity,
          background:
            'linear-gradient(to bottom, rgba(8,8,6,0) 0%, rgba(8,8,6,0.78) 30%, rgba(8,8,6,0.78) 70%, rgba(8,8,6,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 860,
          left: 0,
          right: 0,
          opacity,
          filter: `blur(${blur}px)`,
          transform: `scale(${scale})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 80px',
        }}
      >
        <div style={{ width: 58, height: 6, borderRadius: 3, background: YELLOW, marginBottom: 24 }} />
        <div
          style={{
            maxWidth: 900,
            textAlign: 'center',
            fontFamily,
            fontWeight: 900,
            fontSize: 64,
            lineHeight: 1.18,
            letterSpacing: 0.5,
            color: CREAM,
            textShadow: '0 2px 12px rgba(0,0,0,0.5)',
          }}
        >
          Com o que combina{' '}seu <span style={{ color: YELLOW }}>UAI Tofu</span>?
        </div>
      </div>
    </>
  );
};

// Card de fechamento: a mensagem final + call-to-action, mesma linguagem
// visual, segurando até o vídeo acabar (sem saída própria).
const CloseCard: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame: Math.max(0, frame - CLOSE_START), fps, config: { damping: 16, mass: 0.8, stiffness: 120 } });
  const scale = interpolate(s, [0, 1], [0.92, 1] as number[]);
  const blur = interpolate(frame, [CLOSE_START, CLOSE_START + CLOSE_FADE_IN], [8, 0] as number[], clampCfg);
  const opacity = interpolate(frame, [CLOSE_START, CLOSE_START + CLOSE_FADE_IN], [0, 1] as number[], clampCfg);
  const scrimOpacity = interpolate(frame, [CLOSE_START, CLOSE_START + CLOSE_FADE_IN], [0, 0.6] as number[], clampCfg);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 620,
          opacity: scrimOpacity,
          background: 'linear-gradient(to top, rgba(8,8,6,0.82) 0%, rgba(8,8,6,0) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          left: 0,
          right: 0,
          opacity,
          filter: `blur(${blur}px)`,
          transform: `scale(${scale})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 90px',
        }}
      >
        <div style={{ width: 58, height: 6, borderRadius: 3, background: YELLOW, marginBottom: 22 }} />
        <div
          style={{
            maxWidth: 880,
            textAlign: 'center',
            fontFamily,
            fontWeight: 900,
            fontSize: 48,
            lineHeight: 1.22,
            color: CREAM,
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
          }}
        >
          Vai bem com o que você quiser.
        </div>
        <div
          style={{
            marginTop: 14,
            maxWidth: 800,
            textAlign: 'center',
            fontFamily,
            fontWeight: 700,
            fontSize: 30,
            lineHeight: 1.3,
            color: YELLOW,
            textShadow: '0 2px 8px rgba(0,0,0,0.5)',
          }}
        >
          Experimente do seu jeitinho e conta pra gente!
        </div>
      </div>
    </>
  );
};

export const UaiTofuCombinaCom: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <FontFace />
      <OffthreadVideo
        src={staticFile('uai-tofu-combina/source.mov')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <OpenCard frame={frame} fps={fps} />
      <CloseCard frame={frame} fps={fps} />
    </AbsoluteFill>
  );
};
