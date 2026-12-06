import { useCallback, useEffect, useRef, useState } from 'react';

const LOOP_MODES = ['all', 'one', 'none'];

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useAudioPlayer(playlist) {
  const audioRef = useRef(null);
  const [state, setState] = useState('IDLE');
  const [index, setIndex] = useState(0);
  const [loopMode, setLoopMode] = useState('all');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(NaN);
  const [volume, setVolumeState] = useState(0.7);

  const load = useCallback((nextIndex) => {
    const audio = audioRef.current;
    if (!audio || !playlist.length) {
      setState('ERROR');
      return;
    }

    const normalizedIndex = (nextIndex + playlist.length) % playlist.length;
    setIndex(normalizedIndex);
    setState('LOADING');
    audio.src = playlist[normalizedIndex].src;
    audio.load();
    audio.play().catch(() => {
      setState(audio.error ? 'ERROR' : 'PAUSED');
    });
  }, [playlist]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !playlist.length) {
      setState('ERROR');
      return Promise.resolve();
    }
    if (!audio.src) load(index);
    return audio.play().catch(() => {
      setState(audio.error ? 'ERROR' : 'PAUSED');
    });
  }, [index, load, playlist.length]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setState((current) => (current === 'PLAYING' ? 'PAUSED' : current));
  }, []);

  const toggle = useCallback(() => {
    if (state === 'PLAYING') pause();
    else play();
  }, [pause, play, state]);

  const next = useCallback(() => load(index + 1), [index, load]);
  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) audio.currentTime = 0;
    else load(index - 1);
  }, [index, load]);

  const seekTo = useCallback((ratio) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(ratio, 0), 1) * audio.duration;
  }, []);

  const setVolume = useCallback((value) => {
    const nextVolume = Math.min(Math.max(value, 0), 1);
    if (audioRef.current) audioRef.current.volume = nextVolume;
    setVolumeState(nextVolume);
  }, []);

  const cycleLoop = useCallback(() => {
    setLoopMode((current) => LOOP_MODES[(LOOP_MODES.indexOf(current) + 1) % LOOP_MODES.length]);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const onMetadata = () => setDuration(audio.duration);
    const onTime = () => setCurrentTime(audio.currentTime);
    const onPlaying = () => setState((current) => (current === 'ERROR' ? current : 'PLAYING'));
    const onPause = () => setState((current) => (current === 'PLAYING' ? 'PAUSED' : current));
    const onError = () => setState('ERROR');
    const onEnded = () => {
      setLoopMode((currentLoop) => {
        if (currentLoop === 'one') load(index);
        else if (currentLoop === 'all') load(index + 1);
        else setState('PAUSED');
        return currentLoop;
      });
    };

    audio.addEventListener('loadedmetadata', onMetadata);
    audio.addEventListener('durationchange', onMetadata);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', onMetadata);
      audio.removeEventListener('durationchange', onMetadata);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, [index, load]);

  return {
    audioRef,
    state,
    index,
    loopMode,
    currentTime,
    duration,
    volume,
    track: playlist[index],
    play,
    pause,
    toggle,
    next,
    prev,
    seekTo,
    setVolume,
    cycleLoop,
  };
}
