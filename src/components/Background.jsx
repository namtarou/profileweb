import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { initTheme } from '../lib/accent';
import { THEME } from '../data/profile';

export default function Background({ entered }) {
  const videoRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);

  useEffect(() => {
    if (!entered || !videoRef.current) return;
    videoRef.current.play().catch(() => {});
  }, [entered]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const markReady = () => video.setAttribute('data-ready', 'true');
    video.addEventListener('loadeddata', markReady, { once: true });
    return () => video.removeEventListener('loadeddata', markReady);
  }, []);

  useEffect(() => {
    if (videoRef.current) initTheme(videoRef.current, THEME);
  }, []);

  return (
    <div className="bg-layer" aria-hidden="true">
      <video
        ref={videoRef}
        id="bg-video"
        className="bg-video"
        src="/assets/background.mp4"
        loop
        muted
        playsInline
        preload="auto"
        tabIndex={-1}
      />
      <motion.div className="bg-parallax" style={{ y }} />
      <div className="bg-scrim" />
      <div className="bg-grain" />
    </div>
  );
}
