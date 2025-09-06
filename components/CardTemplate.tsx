'use client';

import React from 'react';
import { Template } from '@/types';

interface CardTemplateProps {
  template: Template;
  recipientName?: string;
  message?: string;
  photoUrl?: string;
  className?: string;
}

export const CardTemplate: React.FC<CardTemplateProps> = ({
  template,
  recipientName = 'Recipient Name',
  message = 'Your personal message will appear here...',
  photoUrl,
  className = ''
}) => {
  const { designConfig } = template;

  const renderCenteredLayout = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-4 sm:p-6 md:p-8">
      {photoUrl && (
        <div className="mb-4 sm:mb-6">
          <img 
            src={photoUrl} 
            alt="Birthday photo" 
            className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 object-cover rounded-full border-2 sm:border-4 border-white shadow-lg"
          />
        </div>
      )}
      <h1 
        className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 md:mb-4 leading-tight"
        style={{ 
          color: designConfig.textColor,
          fontFamily: designConfig.fontFamily 
        }}
      >
        Happy Birthday!
      </h1>
      <h2 
        className="text-lg sm:text-xl md:text-2xl mb-3 sm:mb-4 md:mb-6 leading-tight"
        style={{ 
          color: designConfig.textColor,
          fontFamily: designConfig.fontFamily 
        }}
      >
        {recipientName}
      </h2>
      <p 
        className="text-sm sm:text-base md:text-lg leading-relaxed max-w-xs sm:max-w-sm md:max-w-md px-2"
        style={{ 
          color: designConfig.textColor,
          fontFamily: designConfig.fontFamily 
        }}
      >
        {message}
      </p>
    </div>
  );

  const renderSideBySideLayout = () => (
    <div className="flex flex-col sm:flex-row items-center h-full p-4 sm:p-6 md:p-8 gap-4 sm:gap-6 md:gap-8">
      <div className="flex-1 text-center sm:text-left sm:pr-4 md:pr-8">
        <h1 
          className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 md:mb-4 leading-tight"
          style={{ 
            color: designConfig.textColor,
            fontFamily: designConfig.fontFamily 
          }}
        >
          Happy Birthday!
        </h1>
        <h2 
          className="text-lg sm:text-xl md:text-2xl mb-3 sm:mb-4 md:mb-6 leading-tight"
          style={{ 
            color: designConfig.textColor,
            fontFamily: designConfig.fontFamily 
          }}
        >
          {recipientName}
        </h2>
        <p 
          className="text-sm sm:text-base md:text-lg leading-relaxed"
          style={{ 
            color: designConfig.textColor,
            fontFamily: designConfig.fontFamily 
          }}
        >
          {message}
        </p>
      </div>
      {photoUrl && (
        <div className="flex-shrink-0 order-first sm:order-last">
          <img 
            src={photoUrl} 
            alt="Birthday photo" 
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 object-cover rounded-lg border-2 sm:border-4 border-white shadow-lg"
          />
        </div>
      )}
    </div>
  );

  const renderOverlayLayout = () => (
    <div className="relative h-full">
      {photoUrl && (
        <div className="absolute inset-0">
          <img 
            src={photoUrl} 
            alt="Birthday photo" 
            className="w-full h-full object-cover opacity-30"
          />
        </div>
      )}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-4 sm:p-6 md:p-8">
        <div 
          className="bg-white bg-opacity-90 rounded-lg p-4 sm:p-6 md:p-8 shadow-lg max-w-xs sm:max-w-sm md:max-w-md mx-auto"
          style={{ backdropFilter: 'blur(5px)' }}
        >
          <h1 
            className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 md:mb-4 leading-tight"
            style={{ 
              color: designConfig.textColor,
              fontFamily: designConfig.fontFamily 
            }}
          >
            Happy Birthday!
          </h1>
          <h2 
            className="text-lg sm:text-xl md:text-2xl mb-3 sm:mb-4 md:mb-6 leading-tight"
            style={{ 
              color: designConfig.textColor,
              fontFamily: designConfig.fontFamily 
            }}
          >
            {recipientName}
          </h2>
          <p 
            className="text-sm sm:text-base md:text-lg leading-relaxed"
            style={{ 
              color: designConfig.textColor,
              fontFamily: designConfig.fontFamily 
            }}
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  );

  const renderLayout = () => {
    switch (designConfig.layout) {
      case 'centered':
        return renderCenteredLayout();
      case 'side-by-side':
        return renderSideBySideLayout();
      case 'overlay':
        return renderOverlayLayout();
      default:
        return renderCenteredLayout();
    }
  };

  return (
    <div 
      className={`w-full h-64 sm:h-80 md:h-96 rounded-lg shadow-lg overflow-hidden ${className}`}
      style={{ backgroundColor: designConfig.backgroundColor }}
    >
      {renderLayout()}
    </div>
  );
};

export default CardTemplate;