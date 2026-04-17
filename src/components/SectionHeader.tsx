import { motion } from 'framer-motion';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({ eyebrow, title, subtitle, align = 'left' }: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}
    >
      <div className="eyebrow mb-4 flex items-center gap-3">
        {align === 'center' && <span className="w-8 h-px bg-accent-saffron" />}
        {eyebrow}
        {align !== 'center' && <span className="w-8 h-px bg-accent-saffron" />}
      </div>
      <h2 className="display-l text-balance">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-5 text-lg text-ink-200 text-pretty leading-relaxed">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
