import React from 'react';
import { Composition, Folder } from 'remotion';
import { NiponFestTeaser } from './compositions/NiponFestTeaser';
import { CorreLogoIntro } from './compositions/CorreLogoIntro';
import { VIDEO } from './config/brand';
import { CORRE_VIDEO } from './config/correBrand';
import { ensureFontsLoaded } from './lib/fonts';

ensureFontsLoaded();

export const Root: React.FC = () => {
  return (
    <>
      <Folder name="NiponFest2026">
        <Composition
          id="NiponFestTeaser"
          component={NiponFestTeaser}
          durationInFrames={VIDEO.durationInFrames}
          fps={VIDEO.fps}
          width={VIDEO.width}
          height={VIDEO.height}
        />
      </Folder>
      <Folder name="CorreUmuarama">
        <Composition
          id="CorreLogoIntro"
          component={CorreLogoIntro}
          durationInFrames={CORRE_VIDEO.durationInFrames}
          fps={CORRE_VIDEO.fps}
          width={CORRE_VIDEO.width}
          height={CORRE_VIDEO.height}
        />
      </Folder>
    </>
  );
};
