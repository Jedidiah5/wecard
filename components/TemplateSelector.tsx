'use client';

import React, { useState, useEffect } from 'react';
import { Template } from '@/types';
import { getTemplates } from '@/lib/firestore';
import { sampleTemplates } from '@/lib/seed-templates';
import CardTemplate from './CardTemplate';
import TemplatePlaceholder from './TemplatePlaceholder';

interface TemplateSelectorProps {
  selectedTemplate?: Template;
  onTemplateSelect: (template: Template) => void;
  className?: string;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplate,
  onTemplateSelect,
  className = ''
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Try to fetch from Firestore first
        let fetchedTemplates = await getTemplates();
        
        // If no templates in Firestore, use sample templates
        if (fetchedTemplates.length === 0) {
          fetchedTemplates = sampleTemplates;
        }
        
        setTemplates(fetchedTemplates);
        
        // Auto-select first template if none selected
        if (!selectedTemplate && fetchedTemplates.length > 0) {
          onTemplateSelect(fetchedTemplates[0]);
        }
      } catch (err) {
        console.error('Error loading templates:', err);
        setError('Failed to load templates');
        // Fallback to sample templates
        setTemplates(sampleTemplates);
        if (!selectedTemplate && sampleTemplates.length > 0) {
          onTemplateSelect(sampleTemplates[0]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadTemplates();
  }, [selectedTemplate, onTemplateSelect]);

  if (loading) {
    return (
      <div className={`${className}`}>
        <h3 className="text-lg font-semibold mb-4">Choose a Template</h3>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-32 sm:h-40 md:h-48 rounded-lg mb-2"></div>
              <div className="bg-gray-200 h-4 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${className}`}>
        <h3 className="text-lg font-semibold mb-4">Choose a Template</h3>
        <div className="text-red-600 p-4 bg-red-50 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <h3 className="text-lg font-semibold mb-4">Choose a Template</h3>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className={`cursor-pointer transition-all duration-200 hover:scale-105 touch-manipulation ${
              selectedTemplate?.id === template.id
                ? 'ring-2 sm:ring-4 ring-blue-500 ring-opacity-50'
                : 'hover:shadow-lg'
            }`}
            onClick={() => onTemplateSelect(template)}
          >
            <div className="bg-white rounded-lg overflow-hidden shadow-md">
              {/* Template Preview */}
              <div className="h-32 sm:h-40 md:h-48 relative">
                {imageErrors.has(template.id) ? (
                  <TemplatePlaceholder template={template} className="h-full" />
                ) : (
                  <CardTemplate
                    template={template}
                    recipientName="Sample Name"
                    message="Sample birthday message..."
                    className="h-full"
                  />
                )}
              </div>
              
              {/* Template Info */}
              <div className="p-2 sm:p-3">
                <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">{template.name}</h4>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 capitalize">
                  {template.designConfig.layout.replace('-', ' ')} layout
                </p>
              </div>
              
              {/* Selection Indicator */}
              {selectedTemplate?.id === template.id && (
                <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-blue-500 text-white rounded-full p-1">
                  <svg 
                    className="w-3 h-3 sm:w-4 sm:h-4" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {templates.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No templates available
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;