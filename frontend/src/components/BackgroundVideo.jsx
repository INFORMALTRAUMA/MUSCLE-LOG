import React, { useRef, useEffect, useState } from 'react';

const BackgroundVideo = ({ src, className = "" }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayButton, setShowPlayButton] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if device is mobile
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
      setIsMobile(isMobileDevice);
    };

    checkMobile();

    // Try to autoplay the video
    const attemptAutoplay = async () => {
      if (videoRef.current) {
        try {
          // Set video properties
          videoRef.current.muted = true;
          videoRef.current.playsInline = true;
          videoRef.current.loop = true;
          videoRef.current.preload = 'auto';
          
          // Attempt to play
          const playPromise = videoRef.current.play();
          
          if (playPromise !== undefined) {
            await playPromise;
            setIsPlaying(true);
            setShowPlayButton(false);
          }
        } catch (error) {
          console.log('Autoplay failed:', error);
          // On mobile, show play button if autoplay fails
          if (isMobile) {
            setShowPlayButton(true);
          }
        }
      }
    };

    // Small delay to ensure video is loaded
    const timer = setTimeout(attemptAutoplay, 50);
    return () => clearTimeout(timer);
  }, [isMobile]);

  const handlePlayClick = async () => {
    if (videoRef.current) {
      try {
        await videoRef.current.play();
        setIsPlaying(true);
        setShowPlayButton(false);
      } catch (error) {
        console.log('Manual play failed:', error);
      }
    }
  };

  const handleVideoLoad = () => {
    // Try to play again when video is loaded
    if (!isPlaying && videoRef.current) {
      videoRef.current.play().catch(() => {
        if (isMobile) {
          setShowPlayButton(true);
        }
      });
    }
  };

  return (
    <div className={`relative ${className}`}>
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onLoadedData={handleVideoLoad}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="fixed top-0 left-0 w-full h-full object-cover z-0 pointer-events-none"
        style={{ willChange: 'transform' }}
        src={src}
      />
      
      {/* Play button overlay for mobile when autoplay fails */}
      {showPlayButton && isMobile && (
        <div className="fixed top-0 left-0 w-full h-full z-10 flex items-center justify-center pointer-events-none">
          <button
            onClick={handlePlayClick}
            className="bg-black/50 backdrop-blur-sm rounded-full p-4 pointer-events-auto hover:bg-black/70 transition-colors"
            aria-label="Play background video"
          >
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </button>
        </div>
      )}
      
      {/* Fallback background for when video can't play */}
      {!isPlaying && (
        <div className="fixed top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-800 z-0" />
      )}
    </div>
  );
};

export default BackgroundVideo; 