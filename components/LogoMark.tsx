import React from 'react';
import Image from 'next/image';

interface LogoMarkProps {
  className?: string;
  size?: number;
}

export const LogoMark: React.FC<LogoMarkProps> = ({ className = 'w-10 h-10', size = 40 }) => {
  return (
    <Image
      src="/wcw_logo.png"
      alt="WorkCircle Women Logo"
      width={size}
      height={size}
      className={`${className} object-contain`}
      referrerPolicy="no-referrer"
      priority
    />
  );
};
