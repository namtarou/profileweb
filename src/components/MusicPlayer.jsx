import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatTime } from '../hooks/useAudioPlayer';

const LOOP_LABELS = {
  all: 'Lặp tất cả',
  one: 'Lặp một bài',
  none: 'Không lặp',
};

export default function MusicPlayer({ player }) {
  const [open, setOpen] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const lastVolumeRef = useRef(0.7);
  const {
    audioRef,
    state,
    track,
    currentTime,
    duration,
    volume,
    loopMode,
    toggle,
    next,
    prev,
    seekTo,
    setVolume,
    cycleLoop,
  } = player;

  const progress = Number.isFinite(duration) && duration > 0
    ? Math.min(Math.max(currentTime / duration, 0), 1)
    : 0;
  const isPlaying = state === 'PLAYING';
  const title = state === 'ERROR' ? 'Không tải được bài hát' : track?.title ?? '—';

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

  const LoopIcon = loopMode === 'one' ? Repeat1 : Repeat;
  const isMuted = volume === 0;
  const VolumeIcon = isMuted ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const toggleMute = () => {
    if (isMuted) {
      setVolume(lastVolumeRef.current || 0.7);
      return;
    }
    lastVolumeRef.current = volume;
    setVolume(0);
  };

  return (
    <div className="music-widget" id="music-widget" ref={rootRef}>
      <AnimatePresence>
        {open && (
          <motion.div
            id="music-panel"
            className="music-panel glass"
            role="region"
            aria-label="Trình phát nhạc nền"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'bottom right' }}
          >
            <div className="music-panel__head">
              <p className="music-panel__label">Now playing</p>
              <div
                className="music-panel__title-wrap"
                onMouseEnter={() => setMarqueePaused(true)}
                onMouseLeave={() => setMarqueePaused(false)}
                onFocus={() => setMarqueePaused(true)}
                onBlur={() => setMarqueePaused(false)}
              >
                <p id="music-title" className="music-panel__title" aria-live="polite">
                  <span className={marqueePaused ? 'is-marquee-paused' : ''}>{title}</span>
                </p>
              </div>
            </div>

            <label className="sr-only" htmlFor="music-progress">Tua bài hát</label>
            <input
              id="music-progress"
              className="music-progress"
              type="range"
              min="0"
              max="1000"
              value={Math.round(progress * 1000)}
              step="1"
              onChange={(event) => seekTo(Number(event.target.value) / 1000)}
            />

            <p className="music-time" id="music-time">{formatTime(currentTime)} / {formatTime(duration)}</p>

            <div className="music-controls">
              <button id="btn-prev" className="icon-btn" type="button" aria-label="Bài trước" onClick={prev}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                id="btn-play"
                className="icon-btn icon-btn--primary"
                type="button"
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                aria-pressed={isPlaying}
                onClick={toggle}
              >
                {isPlaying ? <Pause size={21} aria-hidden="true" /> : <Play size={21} aria-hidden="true" />}
              </button>
              <button id="btn-next" className="icon-btn" type="button" aria-label="Bài tiếp theo" onClick={next}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
              <button
                id="btn-loop"
                className="icon-btn"
                type="button"
                aria-label={LOOP_LABELS[loopMode]}
                aria-pressed={loopMode === 'one'}
                data-loop={loopMode}
                onClick={cycleLoop}
              >
                <LoopIcon size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="music-volume">
              <button
                id="btn-mute"
                className="music-volume__mute"
                type="button"
                aria-label={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
                aria-pressed={isMuted}
                onClick={toggleMute}
              >
                <VolumeIcon size={18} aria-hidden="true" />
              </button>
              <label className="sr-only" htmlFor="music-volume">Âm lượng</label>
              <input
                id="music-volume"
                type="range"
                min="0"
                max="100"
                value={Math.round(volume * 100)}
                step="1"
                onChange={(event) => setVolume(Number(event.target.value) / 100)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={toggleRef}
        id="music-toggle"
        className="music-toggle"
        type="button"
        aria-label={open ? 'Đóng trình phát nhạc' : 'Mở trình phát nhạc'}
        aria-expanded={open}
        aria-controls="music-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <svg className="music-progress-ring" viewBox="0 0 72 72" aria-hidden="true">
          <circle className="music-progress-ring__track" cx="36" cy="36" r="32" />
          <circle
            className="music-progress-ring__value"
            cx="36"
            cy="36"
            r="32"
            style={{ strokeDashoffset: 201 - progress * 201 }}
          />
        </svg>
        <span className={`music-toggle__disc ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z" /></svg>
        </span>
      </button>

      <audio ref={audioRef} id="audio-player" preload="metadata" aria-hidden="true" />
    </div>
  );
}
