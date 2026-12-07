import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Wallpaper } from 'lucide-react';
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

// Paused first frame instead of a looping preview, so the list stays cheap.
function Thumb({ src }) {
  return (
    <span className="bg-picker__thumb">
      <video
        src={src}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        onLoadedMetadata={(event) => {
          event.currentTarget.currentTime = 0.1;
        }}
      />
    </span>
  );
}

export default function Background({ entered }) {
  const videoRef = useRef(null);
  const timerRef = useRef(null);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const [index, setIndex] = useState(savedIndex);
  const [prevIndex, setPrevIndex] = useState(null);
  const [open, setOpen] = useState(false);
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

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const select = (next) => {
    if (next === index) return;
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
        <div className="bg-picker" ref={rootRef}>
          <button
            ref={toggleRef}
            id="bg-picker-toggle"
            className="bg-picker__toggle glass"
            type="button"
            aria-label={open ? 'Đóng danh sách video nền' : 'Đổi video nền'}
            aria-expanded={open}
            aria-controls="bg-picker-panel"
            onClick={() => setOpen((value) => !value)}
          >
            <Wallpaper size={18} aria-hidden="true" />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                id="bg-picker-panel"
                className="bg-picker__panel glass"
                role="listbox"
                aria-label="Chọn video nền"
                initial={{ opacity: 0, scale: 0.96, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -8 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top left' }}
              >
                {BACKGROUNDS.map((video, i) => (
                  <button
                    key={video.id}
                    className={`bg-picker__item${i === index ? ' is-active' : ''}`}
                    type="button"
                    role="option"
                    aria-selected={i === index}
                    onClick={() => select(i)}
                  >
                    <Thumb src={video.src} />
                    <span className="bg-picker__name">{video.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}
