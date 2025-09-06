'use client';

import React from 'react';
import { Template } from '@/types';

interface TemplatePlaceholderProps {
  template: Template;
  className?: string;
}

export const TemplatePlaceholder: React.FC<TemplatePlaceholderProps> = ({
  template,
  className = ''
}) => {
  // Generate a gradient based on template colors
  const generateGradient = () => {
    const { backgroundColor, textColor } = template.designConfig;
    return `linear-gradient(135deg, ${backgroundColor} 0%, ${textColor}20 100%)`;
  };

  return (
    <div 
      className={`w-full h-32 rounded-lg flex items-center justify-center ${className}`}
      style={{ background: generateGradient() }}
    >
      <div className="text-center">
        <div 
          className="text-lg font-semibold mb-1"
          style={{ color: template.designConfig.textColor }}
        >
          {template.name}
        </div>
        <div 
          className="text-sm opacity-75"
          style={{ color: template.designConfig.textColor }}
        >
          {template.designConfig.layout}
        </div>
      </div>
    </div>
  );
};

export default TemplatePlaceholder;