import React from 'react';
import { AbsoluteFill } from 'remotion';
import { seeded } from '../lib/animation';

interface SpeedLinesProps {
  frame: number;
  width: number;
  height: number;
  color: string;
  opacity?: number;
  count?: number;
  speed?: number; // px/frame
  angleDeg?: number;
  seedBase?: number;
}

/**
 * Linhas diagonais de velocidade — sugerem movimento/corrida sem ser um
 * sistema de partículas completo. Loop contínuo, nunca param.
 */
export const SpeedLines: React.FC<SpeedLinesProps> = ({
  frame,
  width,
  height,
  color,
  opacity = 0.14,
  count = 10,
  speed = 7,
  angleDeg = -24,
  seedBase = 1,
}) => {
  const diag = Math.sqrt(width * width + height * height);
  const lines = Array.from({ length: count }, (_, i) => {
    const s = seedBase * 97 + i * 13.7;
    const length = diag * (0.25 + seeded(s + 1) * 0.35);
    const thickness = 2 + seeded(s + 2) * 5;
    const laneY = (seeded(s + 3) * 1.3 - 0.15) * height;
    const period = diag * 1.3;
    const startOffset = seeded(s + 4) * period;
    const x = (((frame * speed + startOffset) % period) + period) % period;
    const lineOpacity = opacity * (0.5 + seeded(s + 5) * 0.6);

    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          top: laneY,
          left: x - period,
          width: length,
          height: thickness,
          background: color,
          opacity: lineOpacity,
          borderRadius: thickness,
          transform: `rotate(${angleDeg}deg)`,
          transformOrigin: 'left center',
        }}
      />
    );
  });

  return <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>{lines}</AbsoluteFill>;
};
