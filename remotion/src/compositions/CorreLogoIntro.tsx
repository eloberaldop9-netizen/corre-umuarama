import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FilmGrain } from '../components/FilmGrain';
import { SpeedLines } from '../components/SpeedLines';
import { CORRE_BRAND, CORRE_LOGO_ASPECT } from '../config/correBrand';
import { ci, ciMulti } from '../lib/animation';

const LOGO_SRC = staticFile('corre-logo/corre-lockup.png');

/**
 * Corre Umuarama — vinheta de logo para abertura ou encerramento de vídeos.
 *
 * Estrutura (150f / 5s @30fps):
 *   0–10    fundo entra em corte seco, grain e linhas de velocidade sobem
 *   10–40   a marca é revelada por um corte diagonal (mesma inclinação do
 *           wordmark), com leve escala/blur resolvendo — nunca uma caixa
 *           retangular: o corte e o brilho seguem o alfa real do PNG
 *   30–48   um brilho fino percorre a borda do corte ao revelar
 *   40–50   pequeno pulso de impacto (peso do "pé" tocando o chão)
 *   50–120  hold estático e legível — corte seguro para uso como ABERTURA
 *   120–150 a marca esmaece e o quadro fecha em preto — uso como ENCERRAMENTO
 *
 * Qualquer efeito aplicado sobre a marca (brilho, sombra) é mascarado pelo
 * próprio alfa do PNG — nunca aparece como um retângulo atrás da logo.
 *
 * Para abertura: corte o vídeo em qualquer ponto do hold (ex.: frame ~90).
 * Para encerramento: use o vídeo inteiro, ele já fecha em preto.
 */
export const CorreLogoIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Revelação por corte diagonal — acompanha a inclinação itálica do wordmark.
  const revealStart = 10;
  const revealDur = 26;
  const reveal = ci(frame, [revealStart, revealStart + revealDur], [0, 1], Easing.out(Easing.cubic));
  const slant = 16; // graus de inclinação do corte, em % de deslocamento horizontal
  const topX = ci(reveal, [0, 1], [-slant, 100 + slant]);
  const bottomX = topX - slant;
  const clipPath = `polygon(0 0, ${topX}% 0, ${bottomX}% 100%, 0% 100%)`;

  // Escala/blur discretos — nunca o zoom exagerado de template pronto.
  const entryScale = ci(frame, [revealStart, revealStart + revealDur], [1.045, 1], Easing.out(Easing.cubic));
  const entryBlur = ci(frame, [revealStart, revealStart + revealDur * 0.7], [8, 0], Easing.out(Easing.cubic));

  // Brilho fino que acompanha a borda do corte, mascarado pelo alfa da logo.
  const shineProgress = ci(frame, [revealStart + 4, revealStart + revealDur + 6], [-slant - 10, 118], Easing.out(Easing.cubic));
  const shineOpacity = ci(frame, [revealStart + revealDur - 6, revealStart + revealDur + 10], [1, 0]);

  // Pulso de impacto — o "pé" assenta.
  const impact = ciMulti(frame, [revealStart + revealDur, revealStart + revealDur + 6, revealStart + revealDur + 14], [1, 1.018, 1], Easing.out(Easing.cubic));

  // Respiro contínuo durante o hold.
  const breathe = 1 + Math.sin(frame * 0.045) * 0.005;

  // Saída — some e o quadro fecha em preto (uso como encerramento).
  const outStart = 120;
  const outOpacity = 1 - ci(frame, [outStart, outStart + 20], [0, 1], Easing.in(Easing.cubic));
  const outBlur = ci(frame, [outStart, outStart + 20], [0, 16], Easing.in(Easing.cubic));
  const outScale = ci(frame, [outStart, outStart + 20], [1, 1.05], Easing.in(Easing.cubic));
  const blackOut = ci(frame, [outStart + 18, outStart + 30], [0, 1], Easing.in(Easing.cubic));

  // Fundo entra em corte seco (opacidade simples, nunca em posição).
  const bgIn = ci(frame, [0, 10], [0, 1]);

  const logoWidth = width * 0.62;
  const logoHeight = logoWidth / CORRE_LOGO_ASPECT;

  const maskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${LOGO_SRC})`,
    maskImage: `url(${LOGO_SRC})`,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: CORRE_BRAND.blue }}>
      <AbsoluteFill style={{ opacity: bgIn }}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 65% 50% at 50% 42%, rgba(243,103,23,0.22) 0%, transparent 70%)`,
          }}
        />
        <SpeedLines frame={frame} width={width} height={height} color={CORRE_BRAND.orange} opacity={0.16} count={9} speed={9} seedBase={3} />
        <SpeedLines frame={frame} width={width} height={height} color={CORRE_BRAND.white} opacity={0.07} count={6} speed={5} seedBase={11} angleDeg={-24} />
        <AbsoluteFill
          style={{
            background: 'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 55%, rgba(10,18,50,0.35) 100%)',
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          opacity: outOpacity,
          filter: `blur(${outBlur}px)`,
          transform: `scale(${outScale})`,
        }}
      >
        <div
          style={{
            width: logoWidth,
            height: logoHeight,
            position: 'relative',
            transform: `scale(${entryScale * impact * breathe})`,
            filter: `blur(${entryBlur}px) drop-shadow(0 24px 46px rgba(8,14,40,0.45))`,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, clipPath }}>
            <Img
              src={LOGO_SRC}
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />

            {/* Brilho confinado ao alfa real da logo — nunca um retângulo. */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: shineOpacity,
                mixBlendMode: 'screen',
                background: `linear-gradient(104deg, transparent ${shineProgress - 14}%, rgba(255,255,255,0.9) ${shineProgress}%, transparent ${shineProgress + 14}%)`,
                ...maskStyle,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>

      <FilmGrain frame={frame} opacity={0.035} />

      <AbsoluteFill style={{ backgroundColor: '#000000', opacity: blackOut, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
