import xpNoteSticker from '../../assets/wordup_notebook_asset_pack/stickers/xp-note.svg';
import { StatNoteCard } from './StatNoteCard';

type XpBadgeProps = {
  value: number;
  label?: string;
};

export function XpBadge({ value, label = 'Tích lũy' }: XpBadgeProps) {
  return (
    <StatNoteCard
      backgroundSrc={xpNoteSticker}
      className="rotate-[3deg]"
      label={label}
      value={`${value} XP`}
      variant="blue"
    />
  );
}
