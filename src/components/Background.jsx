import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { initTheme } from '../lib/accent';
import { THEME } from '../data/profile';

const STORAGE_KEY = 'bg-video';
const FADE_MS = 900;

// Only the keys are used: public files are already served from /assets/background,
// so importing their URLs would emit a duplicate hashed copy into dist.
const BACKGROUNDS = Object.keys(import.meta.glob('/public/assets/background/*.{mp4,webm,mov}'))
  .sort((a, b) => a.localeCompare(b))
  .map((path) => {
    const file = path.split('/').pop();
    return {
      id: file,
      src: `/assets/background/${encodeURIComponent(file)}`,
      label: file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
    };
  });

function savedIndex() {
  try {
    const found = BACKGROUNDS.findIndex((video) => video.id === localStorage.getItem(STORAGE_KEY));
    return found === -1 ? 0 : found;
  } catch {
    return 0;
  }
}

export default function Background({ entered }) {
  const videoRef = useRef(null);
  const timerRef = useRef(null);
  const [index, setIndex] = useState(savedIndex);
  const [prevIndex, setPrevIndex] = useState(null);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const current = BACKGROUNDS[index];

  useEffect(() => {
    if (!entered) return;
    videoRef.current?.play().catch(() => {});
  }, [entered, index]);

  useEffect(() => {
    if (videoRef.current) initTheme(videoRef.current, THEME);
  }, [index]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const select = () => {
    if (BACKGROUNDS.length < 2) return;
    const next = (index + 1) % BACKGROUNDS.length;
    setPrevIndex(index);
    setIndex(next);
    try {
      localStorage.setItem(STORAGE_KEY, BACKGROUNDS[next].id);
    } catch {
      // The switcher still works without storage.
    }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPrevIndex(null), FADE_MS);
  };

  const markReady = (event) => event.currentTarget.setAttribute('data-ready', 'true');

  return (
    <>
      <div className="bg-layer" aria-hidden="true">
        {prevIndex !== null && BACKGROUNDS[prevIndex] && (
          <video
            key={BACKGROUNDS[prevIndex].id}
            className="bg-video"
            src={BACKGROUNDS[prevIndex].src}
            loop
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            data-ready="true"
          />
        )}
        {current && (
          <video
            key={current.id}
            ref={videoRef}
            id="bg-video"
            className="bg-video"
            src={current.src}
            loop
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            onLoadedData={markReady}
          />
        )}
        <motion.div className="bg-parallax" style={{ y }} />
        <div className="bg-scrim" />
        <div className="bg-grain" />
      </div>
      {BACKGROUNDS.length > 1 && (
        <button
          className="bg-switch glass"
          type="button"
          aria-label={`Đổi video nền, đang phát ${current.label} (${index + 1}/${BACKGROUNDS.length})`}
          onClick={select}
        >
          <span className="bg-switch__count">{index + 1}/{BACKGROUNDS.length}</span>
          <span className="bg-switch__label">{current.label}</span>
        </button>
      )}
    </>
  );
}
