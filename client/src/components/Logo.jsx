import React from 'react';

const Logo = ({ size = 'md', className = '' }) => {
  const src = '/logo.png';

  const sizeMap = {
    sm: 'h-8',
    md: 'h-12',
    lg: 'h-24',
  };

  return (
    <div className={`flex items-center ${className}`}>
      <img
        src={src}
        alt="EduVista"
        className={`${sizeMap[size] || sizeMap.md} w-auto object-contain drop-shadow-sm`}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
};

export default Logo;
