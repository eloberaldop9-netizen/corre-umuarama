import React from 'react';
import { Composition } from 'remotion';
import { UaiCienciaIntro } from './UaiCienciaIntro';
import { UaiTofuReveal, DURATION as UAI_TOFU_DURATION } from './UaiTofuReveal';
import { UaiSoyToProduct, DURATION as UAI_SOY_DURATION } from './UaiSoyToProduct';
import { UaiTofuMantra, DURATION as UAI_MANTRA_DURATION, FPS as UAI_MANTRA_FPS } from './UaiTofuMantra';
import { UaiTofuFrescalMantra, DURATION as UAI_FRESCAL_DURATION, FPS as UAI_FRESCAL_FPS } from './UaiTofuFrescalMantra';
import { UaiTofuDashboard, DURATION as UAI_DASHBOARD_DURATION, FPS as UAI_DASHBOARD_FPS } from './UaiTofuDashboard';
import { UaiTofuBrandIntro, DURATION as UAI_BRAND_INTRO_DURATION, FPS as UAI_BRAND_INTRO_FPS, WIDTH as UAI_BRAND_INTRO_WIDTH, HEIGHT as UAI_BRAND_INTRO_HEIGHT } from './UaiTofuBrandIntro';
import { GoshenNaCozinhaIntro, DURATION as GOSHEN_DURATION, FPS as GOSHEN_FPS, WIDTH as GOSHEN_WIDTH, HEIGHT as GOSHEN_HEIGHT } from './GoshenNaCozinhaIntro';
import { QueijosDaTerraBrandIntro, DURATION as QDT_DURATION, FPS as QDT_FPS, WIDTH as QDT_WIDTH, HEIGHT as QDT_HEIGHT } from './QueijosDaTerraBrandIntro';
import { UaiTofuQueijosColab, DURATION as COLAB_DURATION, FPS as COLAB_FPS, WIDTH as COLAB_WIDTH, HEIGHT as COLAB_HEIGHT } from './UaiTofuQueijosColab';
import { MarinaDiasEdit, DURATION as MARINA_DURATION, FPS as MARINA_FPS, WIDTH as MARINA_WIDTH, HEIGHT as MARINA_HEIGHT } from './MarinaDiasEdit';
import { MarinaDiasCapa, DURATION as CAPA_DURATION, FPS as CAPA_FPS, WIDTH as CAPA_WIDTH, HEIGHT as CAPA_HEIGHT } from './MarinaDiasCapa';
import { UaiTofuCombinaCom, DURATION as COMBINA_DURATION, FPS as COMBINA_FPS, WIDTH as COMBINA_WIDTH, HEIGHT as COMBINA_HEIGHT } from './UaiTofuCombinaCom';
import { UaiTofuReceitasOutro, DURATION as OUTRO_DURATION, FPS as OUTRO_FPS, WIDTH as OUTRO_WIDTH, HEIGHT as OUTRO_HEIGHT } from './UaiTofuReceitasOutro';
import { UaiTofuMosaicCycle, DURATION as MOSAIC_DURATION, FPS as MOSAIC_FPS, WIDTH as MOSAIC_WIDTH, HEIGHT as MOSAIC_HEIGHT } from './UaiTofuMosaicCycle';
import { UaiTofuOndaDeSabor, DURATION as ONDA_DURATION, FPS as ONDA_FPS, WIDTH as ONDA_WIDTH, HEIGHT as ONDA_HEIGHT } from './UaiTofuOndaDeSabor';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UaiTofuReveal"
        component={UaiTofuReveal}
        durationInFrames={UAI_TOFU_DURATION}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="UaiSoyToProduct"
        component={UaiSoyToProduct}
        durationInFrames={UAI_SOY_DURATION}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="UaiTofuMantra"
        component={UaiTofuMantra}
        durationInFrames={UAI_MANTRA_DURATION}
        fps={UAI_MANTRA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="UaiTofuFrescalMantra"
        component={UaiTofuFrescalMantra}
        durationInFrames={UAI_FRESCAL_DURATION}
        fps={UAI_FRESCAL_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="UaiTofuDashboard"
        component={UaiTofuDashboard}
        durationInFrames={UAI_DASHBOARD_DURATION}
        fps={UAI_DASHBOARD_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="UaiTofuBrandIntro"
        component={UaiTofuBrandIntro}
        durationInFrames={UAI_BRAND_INTRO_DURATION}
        fps={UAI_BRAND_INTRO_FPS}
        width={UAI_BRAND_INTRO_WIDTH}
        height={UAI_BRAND_INTRO_HEIGHT}
      />
      <Composition
        id="GoshenNaCozinhaIntro"
        component={GoshenNaCozinhaIntro}
        durationInFrames={GOSHEN_DURATION}
        fps={GOSHEN_FPS}
        width={GOSHEN_WIDTH}
        height={GOSHEN_HEIGHT}
      />
      <Composition
        id="QueijosDaTerraBrandIntro"
        component={QueijosDaTerraBrandIntro}
        durationInFrames={QDT_DURATION}
        fps={QDT_FPS}
        width={QDT_WIDTH}
        height={QDT_HEIGHT}
      />
      <Composition
        id="UaiTofuQueijosColab"
        component={UaiTofuQueijosColab}
        durationInFrames={COLAB_DURATION}
        fps={COLAB_FPS}
        width={COLAB_WIDTH}
        height={COLAB_HEIGHT}
      />
      <Composition
        id="MarinaDiasEdit"
        component={MarinaDiasEdit}
        durationInFrames={MARINA_DURATION}
        fps={MARINA_FPS}
        width={MARINA_WIDTH}
        height={MARINA_HEIGHT}
      />
      <Composition
        id="MarinaDiasCapa"
        component={MarinaDiasCapa}
        durationInFrames={CAPA_DURATION}
        fps={CAPA_FPS}
        width={CAPA_WIDTH}
        height={CAPA_HEIGHT}
      />
      <Composition
        id="UaiTofuCombinaCom"
        component={UaiTofuCombinaCom}
        durationInFrames={COMBINA_DURATION}
        fps={COMBINA_FPS}
        width={COMBINA_WIDTH}
        height={COMBINA_HEIGHT}
      />
      <Composition
        id="UaiTofuReceitasOutro"
        component={UaiTofuReceitasOutro}
        durationInFrames={OUTRO_DURATION}
        fps={OUTRO_FPS}
        width={OUTRO_WIDTH}
        height={OUTRO_HEIGHT}
      />
      <Composition
        id="UaiTofuMosaicCycle"
        component={UaiTofuMosaicCycle}
        durationInFrames={MOSAIC_DURATION}
        fps={MOSAIC_FPS}
        width={MOSAIC_WIDTH}
        height={MOSAIC_HEIGHT}
      />
      <Composition
        id="UaiTofuOndaDeSabor"
        component={UaiTofuOndaDeSabor}
        durationInFrames={ONDA_DURATION}
        fps={ONDA_FPS}
        width={ONDA_WIDTH}
        height={ONDA_HEIGHT}
      />
      <Composition
        id="UaiCienciaIntro"
        component={UaiCienciaIntro}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ subtitle: 'com Dr. Éric Slywitch' }}
      />
      <Composition
        id="UaiCienciaIntroEntrevista"
        component={UaiCienciaIntro}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ subtitle: 'Entrevista com Dr. Eric' }}
      />
    </>
  );
};
