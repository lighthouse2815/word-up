import { motion, type HTMLMotionProps } from 'framer-motion';

import { cn } from '../../utils/cn';

type PaperCardProps = HTMLMotionProps<'div'>;

export function PaperCard({ children, className, ...props }: PaperCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'rounded-[var(--radius-card)] border-2 border-[color:var(--line)]/38 bg-[color:var(--surface)] p-6 shadow-[var(--shadow-card)] backdrop-blur-md transition-[transform,box-shadow,background-color] duration-200 ease-[var(--ease-bounce)]',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
