import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';

// Capa 9:16 pra entrevista da Marina Dias — mesma identidade visual UAI
// Tofu usada nos cards de abertura do vídeo (MarinaDiasEdit.tsx), agora
// aplicada em cima da foto de competição que o cliente mandou. É uma
// imagem estática (1 frame), não uma animação.
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 24;
export const DURATION = 1;

const RED = '#CC2419';
const YELLOW = '#FBBD3C';
const CREAM = '#FFFDF6';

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

export const MarinaDiasCapa: React.FC = () => {
  return (
    <AbsoluteFill>
      <FontFace />
      <Img
        src={staticFile('marina-dias/cover-bg.png')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />

      {/* véu escuro no topo pra legibilidade do título sobre a foto */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 460,
          background: 'linear-gradient(to bottom, rgba(10,10,8,0.82) 0%, rgba(10,10,8,0) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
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
            fontSize: 62,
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
            fontSize: 26,
            letterSpacing: 1.6,
            lineHeight: 1.3,
            color: CREAM,
            textShadow: '0 2px 8px rgba(0,0,0,0.45)',
          }}
        >
          DIA INTERNACIONAL DAS PESSOAS COM DEFICIÊNCIA
        </div>
      </div>

      {/* selo de identificação, mesma linguagem do vídeo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 1620,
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

      {/* selo da marca no canto, pequeno */}
      <div
        style={{
          position: 'absolute',
          right: 36,
          bottom: 48,
          width: 118,
          height: 118,
          borderRadius: '50%',
          background: '#fffdf6',
          boxShadow: '0 10px 24px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img src={staticFile('uai-tofu/logo.png')} style={{ width: 86, height: 86 * (1264 / 1549) }} />
      </div>
    </AbsoluteFill>
  );
};
