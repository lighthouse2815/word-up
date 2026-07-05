import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

import { cn } from '../../utils/cn';

type FlashcardProps = {
  isFlipped: boolean;
  onFlip: () => void;
  front: ReactNode;
  back: ReactNode;
  className?: string;
};

export function Flashcard({
  isFlipped,
  onFlip,
  front,
  back,
  className,
}: FlashcardProps) {
  return (
    <div className={cn('w-full [perspective:1600px]', className)}>
      <motion.button
        type="button"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.45 }}
        className="relative min-h-[360px] w-full rounded-[32px] border-2 border-[color:var(--line)]/40 text-left shadow-[0_16px_34px_rgb(23_50_77_/_0.08)] [transform-style:preserve-3d]"
        onClick={onFlip}
      >
        <div className="absolute inset-0 rounded-[30px] bg-[linear-gradient(180deg,var(--flashcard-front-start),var(--flashcard-front-end))] p-6 [backface-visibility:hidden] sm:p-8">
          {front}
        </div>
        <div className="absolute inset-0 rounded-[30px] bg-[linear-gradient(180deg,var(--flashcard-back-start),var(--flashcard-back-end))] p-6 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-8">
          {back}
        </div>
      </motion.button>
    </div>
  );
}
