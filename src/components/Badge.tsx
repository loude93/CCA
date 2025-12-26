import React from 'react';

interface BadgeProps {
  variant: 'expert' | 'default';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ variant, children }) => {
  const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
  
  const variantClasses = {
    expert: 'bg-blue-100 text-blue-800',
    default: 'bg-gray-100 text-gray-800'
  };
  
  return (
    <span className={`${baseClasses} ${variantClasses[variant]}`}>
      {children}
    </span>
  );
};
