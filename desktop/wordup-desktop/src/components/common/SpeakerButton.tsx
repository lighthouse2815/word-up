import { Volume2 } from 'lucide-react';

import { HandDrawnButton } from './HandDrawnButton';

type SpeakerButtonProps = {
  onClick?: () => void;
  label?: string;
};

export function SpeakerButton({
  onClick,
  label = 'Play pronunciation',
}: SpeakerButtonProps) {
  return (
    <HandDrawnButton
      size="icon"
      variant="secondary"
      aria-label={label}
      onClick={onClick}
    >
      <Volume2 className="h-4 w-4" />
    </HandDrawnButton>
  );
}
