import React from 'react';
import { Badge } from './Badge';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">
              Analyseur de CCA Multicritères
            </h1>
            <Badge variant="expert">Expert</Badge>
          </div>
          <div className="text-sm text-gray-600 font-medium">
            MADE BY MAISSINE
          </div>
        </div>
      </div>
    </header>
  );
};
