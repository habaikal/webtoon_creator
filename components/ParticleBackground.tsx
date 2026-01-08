import React, { useMemo } from 'react';

const ParticleBackground: React.FC = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 25 }).map((_, i) => {
      const size = Math.random() * 40 + 10;
      const style = {
        width: `${size}px`,
        height: `${size}px`,
        left: `${Math.random() * 100}%`,
        animationDuration: `${Math.random() * 15 + 10}s`,
        animationDelay: `${Math.random() * 5}s`,
      };
      return <div key={i} className="particle" style={style}></div>;
    });
  }, []);

  return <div className="fixed top-0 left-0 w-full h-full -z-10">{particles}</div>;
};

export default ParticleBackground;
