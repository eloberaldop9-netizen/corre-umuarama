import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FilmGrain } from '../components/FilmGrain';
import { SpeedLines } from '../components/SpeedLines';
import { CORRE_BRAND, CORRE_LOGO_ASPECT } from '../config/correBrand';
import { ci, ciMulti } from '../lib/animation';

/**
 * Corre Umuarama — vinheta de logo para abertura ou encerramento de vídeos.
 *
 * Estrutura (150f / 5s @30fps):
 *   0–10   fundo entra em corte seco, grain e linhas de velocidade sobem
 *   10–38  a marca "chega correndo": escala 1.5→1.0 com blur de movimento
 *          resolvendo e leve overshoot, como se freasse na posição final
 *   34–50  um brilho diagonal varre a marca assim que ela assenta
 *   38–48  pequeno pulso de impacto (peso do "pé" tocando o chão)
 *   48–120 hold estático e legível — corte seguro para uso como ABERTURA
 *   120–150 a marca esmaece e o quadro fecha em preto — uso como ENCERRAMENTO
 *
 * Para abertura: corte o vídeo em qualquer ponto do hold (ex.: frame ~90).
 * Para encerramento: use o vídeo inteiro, ele já fecha em preto.
 */
export const CorreLogoIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Entrada: a marca "chega correndo" — escala + blur resolvendo, leve overshoot.
  const entryStart = 10;
  const scale = ciMulti(
    frame,
    [entryStart, entryStart + 22, entryStart + 30],
    [1.5, 0.975, 1],
    Easing.out(Easing.cubic)
  );
  const entryBlur = ci(frame, [entryStart, entryStart + 18], [22, 0], Easing.out(Easing.cubic));
  const entryOpacity = ci(frame, [entryStart, entryStart + 8], [0, 1]);
  const driftY = ci(frame, [entryStart, entryStart + 28], [-50, 0], Easing.out(Easing.cubic));
  const driftX = ci(frame, [entryStart, entryStart + 28], [34, 0], Easing.out(Easing.cubic));

  // Pulso de impacto — o "pé" assenta.
  const impact = ciMulti(frame, [36, 40, 48], [1, 1.025, 1], Easing.out(Easing.cubic));

  // Respiro contínuo durante o hold.
  const breathe = 1 + Math.sin(frame * 0.05) * 0.006;

  // Brilho diagonal que varre a marca ao assentar.
  const sweepX = ci(frame, [32, 56], [-30, 130], Easing.out(Easing.cubic));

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
            opacity: entryOpacity,
            transform: `translate(${driftX}px, ${driftY}px) scale(${scale * impact * breathe})`,
            filter: `blur(${entryBlur}px)`,
          }}
        >
          <Img
            src={staticFile('corre-logo/corre-lockup.png')}
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
          {sweepX > -30 && sweepX < 130 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(110deg, transparent ${sweepX - 22}%, rgba(255,255,255,0.65) ${sweepX}%, transparent ${sweepX + 22}%)`,
                mixBlendMode: 'overlay',
              }}
            />
          )}
        </div>
      </AbsoluteFill>

      <FilmGrain frame={frame} opacity={0.035} />

      <AbsoluteFill style={{ backgroundColor: '#000000', opacity: blackOut, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
