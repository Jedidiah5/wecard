'use client';

import React, { useState } from 'react';
import { Template } from '@/types';
import TemplateSelector from '@/components/TemplateSelector';
import CardTemplate from '@/components/CardTemplate';

export default function TestTemplatesPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | undefined>();
  const [recipientName, setRecipientName] = useState('John Doe');
  const [message, setMessage] = useState('Wishing you a wonderful birthday filled with happiness and joy!');

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Template System Test
          </h1>
          <p className="text-gray-600">
            Test the card template system functionality
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Template Selector */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <TemplateSelector
              selectedTemplate={selectedTemplate}
              onTemplateSelect={setSelectedTemplate}
            />
          </div>

          {/* Preview and Controls */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Card Preview</h3>
            
            {/* Controls */}
            <div className="mb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Preview */}
            {selectedTemplate ? (
              <CardTemplate
                template={selectedTemplate}
                recipientName={recipientName}
                message={message}
              />
            ) : (
              <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Select a template to see preview</p>
              </div>
            )}
          </div>
        </div>

        {/* Template Details */}
        {selectedTemplate && (
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Selected Template Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <strong>Name:</strong> {selectedTemplate.name}
              </div>
              <div>
                <strong>Layout:</strong> {selectedTemplate.designConfig.layout}
              </div>
              <div>
                <strong>Background Color:</strong> 
                <span 
                  className="inline-block w-4 h-4 rounded ml-2 border"
                  style={{ backgroundColor: selectedTemplate.designConfig.backgroundColor }}
                ></span>
                {selectedTemplate.designConfig.backgroundColor}
              </div>
              <div>
                <strong>Text Color:</strong> 
                <span 
                  className="inline-block w-4 h-4 rounded ml-2 border"
                  style={{ backgroundColor: selectedTemplate.designConfig.textColor }}
                ></span>
                {selectedTemplate.designConfig.textColor}
              </div>
              <div>
                <strong>Font Family:</strong> {selectedTemplate.designConfig.fontFamily}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}