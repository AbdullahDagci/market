import React from 'react';
import { cn } from '../../lib/utils/cn';

interface ActionBarProps {
  children: React.ReactNode;
  className?: string;
}

export const ActionBar: React.FC<ActionBarProps> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'bg-gray-800 border-t border-gray-700 px-3 py-2 flex items-center gap-2',
        className
      )}
    >
      {children}
    </div>
  );
};
