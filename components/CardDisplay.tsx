'use client';

import React, { useState } from 'react';
import { Card, Template } from '@/types';
import { CardTemplate } from './CardTemplate';
import AudioPlayer from './AudioPlayer';

interface CardDisplayProps {
  card: Card;
  template: Template;
  className?: string;
}

export const CardDisplay: React.FC<CardDisplayProps> = ({
  card,
  template,
  className = ''
}) => {
  const [showFullscreen, setShowFullscreen] = useState(false);

  const handleFullscreenToggle = () => {
    setShowFullscreen(!showFullscreen);
  };

  const cardContent = (
    <CardTemplate
      template={template}
      recipientName={card.recipientName}
      message={card.message}
      photoUrl={card.photoUrl}
      className="w-full h-full"
    />
  );

  return (
    <div className={`max-w-4xl mx-auto ${className}`}>
      {/* Audio Player */}
      <AudioPlayer />
      
      {/* Card Display */}
      <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8 mb-6 md:mb-8 animate-slide-up">
        <div className="aspect-[4/3] max-w-2xl mx-auto transform hover:scale-105 transition-transform duration-300">
          {cardContent}
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center mt-6 md:mt-8 gap-3 sm:gap-4">
          <button
            onClick={handleFullscreenToggle}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2 touch-manipulation"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
            <span className="text-sm sm:text-base">View Fullscreen</span>
          </button>
          
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: `Birthday Card for ${card.recipientName}`,
                  text: 'Check out this beautiful birthday card!',
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Card link copied to clipboard!');
              }
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2 touch-manipulation"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
            </svg>
            <span className="text-sm sm:text-base">Share Card</span>
          </button>
        </div>
      </div>

      {/* Card Details */}
      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">Card Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm text-gray-600">
          <div className="break-words">
            <span className="font-medium">Recipient:</span> {card.recipientName}
          </div>
          <div className="break-words">
            <span className="font-medium">Template:</span> {template.name}
          </div>
          <div>
            <span className="font-medium">Created:</span> {
              card.createdAt instanceof Date 
                ? card.createdAt.toLocaleDateString()
                : new Date(card.createdAt).toLocaleDateString()
            }
          </div>
          <div className="break-all">
            <span className="font-medium">Card ID:</span> {card.id}
          </div>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {showFullscreen && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="relative max-w-6xl w-full">
            <button
              onClick={handleFullscreenToggle}
              className="absolute -top-8 sm:-top-12 right-0 text-white hover:text-gray-300 transition-colors p-2 touch-manipulation"
            >
              <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="aspect-[4/3] w-full">
              {cardContent}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CardDisplay;