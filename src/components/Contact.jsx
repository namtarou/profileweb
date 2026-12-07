import { motion } from 'framer-motion';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { FaFacebookF, FaGithub, FaTiktok } from 'react-icons/fa';
import { SOCIALS } from '../data/profile';

const icons = {
  facebook: FaFacebookF,
  tiktok: FaTiktok,
  discord: MessageCircle,
  github: FaGithub,
};

const reveal = { duration: 0.95, ease: [0.22, 1, 0.36, 1] };

export default function Contact({ onSocial }) {
  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <section className="section section--contact" id="contact" aria-labelledby="contact-title">
      <div className="section__inner">
        <motion.div className="rule" initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 1, scaleX: 1 }} viewport={{ once: true }} transition={reveal} aria-hidden="true" />
        <motion.h2 className="section__title" id="contact-title" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={reveal}>
          Contact
        </motion.h2>
        <motion.p className="section__lead" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...reveal, delay: 0.08 }}>
          Kết nối để cùng bàn luận về lập trình, hệ thống nhúng, phần cứng, cũng như chia sẻ sở thích về anime và game.
        </motion.p>

        <ul className="social-list" id="social-list" role="list">
          {SOCIALS.map((social, index) => {
            const Icon = icons[social.id];
            const isLink = social.url?.startsWith('http');
            const common = (
              <>
                <span className="social-btn__icon" aria-hidden="true"><Icon /></span>
                <span className="social-btn__label">{social.label}</span>
                <motion.span className="social-btn__arrow" aria-hidden="true" whileHover={{ x: 5, y: -3 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                  <ArrowUpRight size={20} />
                </motion.span>
              </>
            );

            return (
              <motion.li
                key={social.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ ...reveal, delay: index * 0.08 }}
              >
                {isLink ? (
                  <a
                    className="social-btn glass"
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-social={social.id}
                    aria-label={`${social.label} (mở tab mới)`}
                    onPointerMove={handlePointerMove}
                  >
                    {common}
                  </a>
                ) : (
                  <button
                    className="social-btn glass"
                    type="button"
                    data-social={social.id}
                    aria-label={`${social.label} (chưa có liên kết)`}
                    onPointerMove={handlePointerMove}
                    onClick={() => onSocial(social)}
                  >
                    {common}
                  </button>
                )}
              </motion.li>
            );
          })}
        </ul>

        <motion.p className="section__foot" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          © 2026 Fujimiya Amane
        </motion.p>
      </div>
    </section>
  );
}
