'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Template } from '@/types';
import { sampleTemplates } from '@/lib/seed-templates';
import CardTemplate from './CardTemplate';
import TemplatePlaceholder from './TemplatePlaceholder';

interface TemplateGalleryProps {
  className?: string;
  showTitle?: boolean;
  maxTemplates?: number;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  className = '',
  showTitle = true,
  maxTemplates = 6
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const router = useRouter();

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoading(true);
        // Always use sample templates for now (Firebase optional)
        const displayTemplates = sampleTemplates.slice(0, maxTemplates);
        setTemplates(displayTemplates);
      } catch (err) {
        console.error('Error loading templates:', err);
        // Fallback to sample templates
        setTemplates(sampleTemplates.slice(0, maxTemplates));
      } finally {
        setLoading(false);
      }
    };

    // Add a small delay to simulate loading and prevent flash
    setTimeout(() => {
      loadTemplates();
    }, 100);
  }, [maxTemplates]);

  const handleTemplateClick = (template: Template) => {
    // Navigate to design page with selected template
    router.push(`/design?template=${template.id}`);
  };

  if (loading) {
    return (
      <div className={className}>
        {showTitle && (
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
            Choose from Our Templates
          </h2>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: maxTemplates }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-64 rounded-lg mb-3"></div>
              <div className="bg-gray-200 h-4 rounded w-3/4 mx-auto"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {showTitle && (
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
          Choose from Our Templates
        </h2>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {templates.map((template) => (
          <div
            key={template.id}
            className="cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl group touch-manipulation"
            onClick={() => handleTemplateClick(template)}
          >
            <div className="bg-white rounded-lg overflow-hidden shadow-lg">
              {/* Template Preview */}
              <div className="h-48 sm:h-56 md:h-64 relative overflow-hidden">
                {imageErrors.has(template.id) ? (
                  <TemplatePlaceholder template={template} className="h-full" />
                ) : (
                  <CardTemplate
                    template={template}
                    recipientName="Happy Birthday!"
                    message="Wishing you a wonderful day filled with happiness and joy!"
                    className="h-full transform group-hover:scale-110 transition-transform duration-300"
                  />
                )}
                
                {/* Overlay on hover/touch */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button className="bg-white text-gray-800 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-semibold shadow-lg text-sm sm:text-base">
                      Use This Template
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Template Info */}
              <div className="p-3 sm:p-4 text-center">
                <h3 className="font-semibold text-gray-900 text-base sm:text-lg">{template.name}</h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 capitalize">
                  {template.designConfig.layout.replace('-', ' ')} layout
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {templates.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No templates available at the moment</p>
          <p className="text-sm mt-2">Please try again later</p>
        </div>
      )}
    </div>
  );
};

export default TemplateGallery;