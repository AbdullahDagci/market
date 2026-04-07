import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface TouchModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  fullScreen?: boolean;
  className?: string;
  showClose?: boolean;
}

export const TouchModal: React.FC<TouchModalProps> = ({
  open,
  onClose,
  title,
  children,
  fullScreen = false,
  className,
  showClose = true,
}) => {
  useEffect(() => {
    if (open) {
      const handler = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handler);
      return () => window.removeEventListener('keydown', handler);
    }
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div
        className={cn(
          'relative bg-gray-800 rounded-xl shadow-2xl flex flex-col',
          fullScreen ? 'w-full h-full rounded-none' : 'w-[90%] max-w-2xl max-h-[90vh]',
          className
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          {showClose && (
            <button
              onClick={onClose}
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-auto p-6">{children}</div>
      </div>
    </div>
  );
};
