import React, { useState } from 'react';

interface Stage3DWrapperProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

/**
 * Adds interactive 3D perspective tilt and volumetric depth shadow
 * to any anatomical, physiological, or clinical SVG/visual stage.
 */
export const Stage3DWrapper: React.FC<Stage3DWrapperProps> = ({
  children,
  className = '',
  intensity = 1,
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  return (
    <div
      style={{ perspective: '950px' }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -ny * 6 * intensity, ry: nx * 8 * intensity });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 180ms ease-out',
        }}
        className="drop-shadow-[0_14px_26px_rgba(2,6,23,0.45)]"
      >
        {children}
      </div>
    </div>
  );
};
