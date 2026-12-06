import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Background from './components/Background';
import Contact from './components/Contact';
import EntranceGate from './components/EntranceGate';
import Hero from './components/Hero';
import MusicPlayer from './components/MusicPlayer';
import RippleOverlay from './components/RippleOverlay';
import SectionNav from './components/SectionNav';
import Skills from './components/Skills';
import Toast from './components/Toast';
import { PLAYLIST } from './data/profile';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import useSectionSnap from './hooks/useSectionSnap';

const TOAST_DURATION_MS = 2600;

export default function App() {
  const [entered, setEntered] = useState(false);
  const [toast, setToast] = useState('');
  const player = useAudioPlayer(PLAYLIST);
  useSectionSnap();

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleEnter = useCallback(() => {
    if (entered) return;
    setEntered(true);
    player.play();
  }, [entered, player]);

  const handleSocial = useCallback((social) => {
    showToast(`Hãy cập nhật liên kết ${social.label} trong src/data/profile.js`);
  }, [showToast]);

  return (
    <MotionConfig reducedMotion="user">
      <Background entered={entered} />
      <AnimatePresence>
        {!entered && <EntranceGate key="gate" onEnter={handleEnter} />}
      </AnimatePresence>
      <main className="page" id="page">
        <Hero entered={entered} />
        <Skills />
        <Contact onSocial={handleSocial} />
      </main>
      <SectionNav />
      <MusicPlayer player={player} />
      <RippleOverlay />
      <Toast message={toast} />
    </MotionConfig>
  );
}
