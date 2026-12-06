import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Cpu,
  CircuitBoard,
  Code2,
  Network,
  Radio,
  Terminal,
} from 'lucide-react';
import { SKILLS } from '../data/profile';
import SkillPreview from './SkillPreview';

const icons = {
  linux: Terminal,
  python: Code2,
  cpp: Code2,
  network: Network,
  soldering: CircuitBoard,
  mechatronics: Cpu,
};

const software = SKILLS.filter((skill) => skill.group === 'software');
const hardware = SKILLS.filter((skill) => skill.group === 'hardware');
const reveal = { duration: 0.95, ease: [0.22, 1, 0.36, 1] };
const swap = { duration: 0.9, ease: [0.22, 1, 0.36, 1] };

function SkillCard({ skill, index, active, onSelect }) {
  const ref = useRef(null);
  const Icon = icons[skill.id] ?? Radio;

  const handlePointerMove = (event) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || event.pointerType === 'touch') return;
    ref.current.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    ref.current.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ ...reveal, delay: index * 0.08 }}
    >
      <motion.button
        ref={ref}
        type="button"
        className={`skill-card${active ? ' is-active' : ''}`}
        aria-pressed={active}
        onClick={() => onSelect(skill.id)}
        whileHover={{ y: -6, scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onPointerMove={handlePointerMove}
      >
        <span className="skill-card__icon" aria-hidden="true"><Icon size={21} /></span>
        <span className="skill-card__name">{skill.label}</span>
        <span className="skill-card__pulse" aria-hidden="true" />
      </motion.button>
    </motion.li>
  );
}

function Group({ title, skills, activeId, onSelect }) {
  return (
    <motion.article
      className="skill-group glass"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reveal}
    >
      <h3 className="skill-group__title">{title}</h3>
      <ul className="skill-list">
        {skills.map((skill, index) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            index={index}
            active={skill.id === activeId}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </motion.article>
  );
}

export default function Skills() {
  const [activeId, setActiveId] = useState(SKILLS[0].id);
  const activeSkill = SKILLS.find((skill) => skill.id === activeId) ?? SKILLS[0];

  return (
    <section className="section section--skills" id="skills" aria-labelledby="skills-title">
      <div className="section__inner">
        <motion.div className="rule" initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 1, scaleX: 1 }} viewport={{ once: true }} transition={reveal} aria-hidden="true" />
        <motion.h2 className="section__title" id="skills-title" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={reveal}>
          Kỹ năng chuyên môn
        </motion.h2>
        <motion.p className="section__lead" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...reveal, delay: 0.08 }}>
          Chạm vào từng kỹ năng để xem nó vận hành — từ dòng lệnh, từng byte nhúng đến đường mạch và chuyển động cơ khí.
        </motion.p>

        <div className="skills-showcase">
          <div className="skills-grid">
            <Group title="Software & Systems" skills={software} activeId={activeId} onSelect={setActiveId} />
            <Group title="Hardware & Engineering" skills={hardware} activeId={activeId} onSelect={setActiveId} />
          </div>

          <div className="skill-preview glass" id="skill-preview" role="region" aria-label="Bảng trình diễn kỹ năng">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSkill.id}
                className="skill-preview__swap"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={swap}
              >
                <SkillPreview skill={activeSkill} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
