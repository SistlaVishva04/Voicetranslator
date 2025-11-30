import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  hover = true 
}) => {
  return (
    <div className={`
      backdrop-blur-lg bg-white/10 
      border border-white/20 
      rounded-2xl shadow-xl
      ${hover ? 'hover:bg-white/15 hover:scale-105' : ''}
      transition-all duration-300 ease-out
      ${className}
    `}>
      {children}
    </div>
  );
};

export default GlassCard;