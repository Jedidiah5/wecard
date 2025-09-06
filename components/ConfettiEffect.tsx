'use client';

import React, { useEffect, useState } from 'react';
import Confetti from 'react-confetti';

interface ConfettiEffectProps {
  duration?: number; // Duration in milliseconds
  className?: string;
}

export const ConfettiEffect: React.FC<ConfettiEffectProps> = ({
  duration = 5000, // Default 5 seconds
  className = ''
}) => {
  const [windowDimensions, setWindowDimensions] = useState({
    width: 0,
    height: 0
  });
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Set initial window dimensions
    const updateWindowDimensions = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    // Set dimensions on mount
    updateWindowDimensions();

    // Add resize listener
    window.addEventListener('resize', updateWindowDimensions);

    // Set timer to stop confetti after duration
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, duration);

    // Cleanup
    return () => {
      window.removeEventListener('resize', updateWindowDimensions);
      clearTimeout(timer);
    };
  }, [duration]);

  if (!showConfetti || windowDimensions.width === 0) {
    return null;
  }

  return (
    <div className={`fixed inset-0 pointer-events-none z-40 ${className}`}>
      <Confetti
        width={windowDimensions.width}
        height={windowDimensions.height}
        recycle={false}
        numberOfPieces={200}
        gravity={0.3}
        initialVelocityY={20}
        colors={[
          '#FF6B6B', // Red
          '#4ECDC4', // Teal
          '#45B7D1', // Blue
          '#96CEB4', // Green
          '#FFEAA7', // Yellow
          '#DDA0DD', // Plum
          '#98D8C8', // Mint
          '#F7DC6F', // Light Yellow
          '#BB8FCE', // Light Purple
          '#85C1E9'  // Light Blue
        ]}
        wind={0.05}
        opacity={0.8}
      />
    </div>
  );
};

export default ConfettiEffect;