import { useEffect, useState } from 'react';
import logoAnimated from '@/assets/icons/logo-animated.svg';

interface SiteLogoFullscreenProps {
  autoCloseDelay?: number;
  autoClose?: boolean;
  onClose?: () => void;
  className?: string;
}

export const SiteLogoFullscreen = ({
  autoCloseDelay = 1200,
  autoClose = true,
  onClose,
  className = '',
}: SiteLogoFullscreenProps) => {
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!autoClose) return;

    // Thời gian vẽ nét (1.2s) + đổ màu (0.5s) = 1.7s, sau đó đợi autoCloseDelay để đóng
    const totalDuration = 1700 + autoCloseDelay;

    const timer = setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, 600); // Khớp với transition fade-out (600ms)
    }, totalDuration);

    return () => clearTimeout(timer);
  }, [autoClose, autoCloseDelay, onClose]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-10000 flex flex-col items-center justify-center bg-white transition-all duration-600 ease-in-out ${
        isClosing
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100 pointer-events-auto'
      } ${className}`}
    >
      <div className="flex flex-col items-center justify-center p-6 text-center max-w-xl w-full">
        {/* Dùng biến logoAnimated đã import */}
        <img
          src={logoAnimated}
          alt="Site Logo"
          className="w-40 md:w-50 lg:w-60 h-auto aspect-71/55 drop-shadow-md"
        />
      </div>
    </div>
  );
};
