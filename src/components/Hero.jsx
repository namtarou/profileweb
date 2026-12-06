import { Fragment, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { PROFILE } from '../data/profile';

const reveal = { duration: 0.95, ease: [0.22, 1, 0.36, 1] };

export default function Hero({ entered }) {
  const panelRef = useRef(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [4, -4]), { stiffness: 70, damping: 22 });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4, 4]), { stiffness: 70, damping: 22 });

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const items = [
    { id: 'avatar', content: (
      <motion.div
        className="hero__portrait"
        initial={{ opacity: 0, y: 28 }}
        animate={entered ? { opacity: 1, y: 0 } : {}}
        transition={{ ...reveal, delay: 0.28 }}
      >
        <div className="signal-ring" aria-hidden="true" />
        <img id="avatar" src="/assets/avt.jpg" alt={PROFILE.name} width="640" height="640" decoding="async" fetchPriority="high" />
      </motion.div>
    ) },
    { id: 'name', content: (
      <motion.h1
        className="hero__name"
        id="hero-name"
        initial={{ opacity: 0, y: 28 }}
        animate={entered ? { opacity: 1, y: 0 } : {}}
        transition={{ ...reveal, delay: 0.34 }}
      >
        {PROFILE.name}
      </motion.h1>
    ) },
    { id: 'realname', content: (
      <motion.div initial={{ opacity: 0, y: 28 }} animate={entered ? { opacity: 1, y: 0 } : {}} transition={{ ...reveal, delay: 0.4 }}>
        <span className="badge" id="profile-realname">{PROFILE.realName}</span>
      </motion.div>
    ) },
    { id: 'role', content: (
      <motion.p className="hero__role" id="profile-role" initial={{ opacity: 0, y: 28 }} animate={entered ? { opacity: 1, y: 0 } : {}} transition={{ ...reveal, delay: 0.48 }}>
        {PROFILE.role}
      </motion.p>
    ) },
    { id: 'tagline', content: (
      <motion.p className="hero__tagline" id="profile-tagline" initial={{ opacity: 0, y: 28 }} animate={entered ? { opacity: 1, y: 0 } : {}} transition={{ ...reveal, delay: 0.56 }}>
        {PROFILE.tagline}
      </motion.p>
    ) },
  ];

  return (
    <section className="section section--hero" id="hero" aria-labelledby="hero-name">
      <motion.div
        ref={panelRef}
        className="hero glass"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        role="group"
        aria-label="Giới thiệu Fujimiya Amane"
      >
        <div className="hero__portrait-wrap">
          {items[0].content}
        </div>
        <div className="hero__copy">
          {items.slice(1).map((item) => <Fragment key={item.id}>{item.content}</Fragment>)}
          <motion.div className="rule" initial={{ opacity: 0, scaleX: 0 }} animate={entered ? { opacity: 1, scaleX: 1 } : {}} transition={{ ...reveal, delay: 0.64 }} aria-hidden="true" />
          <motion.p className="hero__cue" initial={{ opacity: 0 }} animate={entered ? { opacity: 1 } : {}} transition={{ ...reveal, delay: 0.72 }} aria-hidden="true">
            <span className="hero__cue-line" />
            Cuộn xuống
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
}
