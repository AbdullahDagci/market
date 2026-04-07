import React from 'react';
import { cn } from '../../lib/utils/cn';

const variants = {
  primary: 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white',
  success: 'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white',
  danger: 'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white',
  warning: 'bg-yellow-600 hover:bg-yellow-700 active:bg-yellow-800 text-white',
  ghost: 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white',
  outline: 'border-2 border-gray-500 hover:bg-gray-700 active:bg-gray-600 text-white',
};

const sizes = {
  sm: 'min-h-[44px] min-w-[44px] px-3 py-2 text-sm',
  md: 'min-h-[56px] min-w-[56px] px-4 py-3 text-base',
  lg: 'min-h-[64px] min-w-[64px] px-5 py-4 text-lg',
  xl: 'min-h-[80px] min-w-[80px] px-6 py-5 text-xl',
};

interface TouchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
}

export const TouchButton: React.FC<TouchButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  loading = false,
  disabled,
  className,
  children,
  ...props
}) => {
  return (
    <button
      className={cn(
        'relative overflow-hidden rounded-lg font-semibold transition-all duration-150',
        'flex items-center justify-center gap-2',
        'ripple-effect',
        'focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-900',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        (disabled || loading) && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        icon
      )}
      {children}
    </button>
  );
};
