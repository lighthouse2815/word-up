import { Lightbulb, Sparkles } from 'lucide-react';

import { PaperCard } from '../common/PaperCard';

export function StudyTipCard() {
  return (
    <PaperCard className="relative overflow-hidden bg-[color:var(--yellow)]/82">
      <div className="relative space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/78 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/72">
            <Lightbulb className="h-4 w-4" />
            Mẹo học
          </div>
          <Sparkles className="h-5 w-5 text-[color:var(--ink)]/62" />
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl font-black">Sticky note của hôm nay</h2>
          <p className="max-w-md text-base leading-8 text-[color:var(--ink)]/78">
            Học từ mới theo ngữ cảnh và đặt câu với từ đó. Não bộ sẽ ghi nhớ tốt hơn!
          </p>
        </div>

        <div className="relative min-h-[170px] rounded-[24px] border border-[color:var(--line)]/25 bg-white/56">
          {/* TODO: Replace this CSS illustration with SVG assets from assets/wordup_notebook_asset_pack when available. */}
          <div className="absolute bottom-5 left-5 h-16 w-16 rounded-full bg-[color:var(--pink)]/58" />
          <div className="absolute bottom-10 left-14 h-24 w-12 rounded-t-[28px] rounded-b-[10px] bg-[color:var(--blue)]/72" />
          <div className="absolute bottom-20 left-18 h-10 w-10 rounded-full bg-white/80" />
          <div className="absolute bottom-24 left-22 h-2.5 w-2.5 rounded-full bg-[color:var(--ink)]" />
          <div className="absolute bottom-24 left-28 h-2.5 w-2.5 rounded-full bg-[color:var(--ink)]" />
          <div className="absolute bottom-18 left-23 h-2 w-7 rounded-full bg-[color:var(--ink)]/60" />
          <div className="absolute right-8 top-7 h-10 w-10 rounded-[18px] bg-[color:var(--green)]/72" />
          <div className="absolute right-18 top-16 h-6 w-6 rounded-full bg-[color:var(--pink)]/58" />
          <div className="absolute right-8 top-20 h-6 w-14 rounded-full bg-white/70" />
          <div className="absolute inset-x-4 bottom-4 h-2 rounded-full bg-[color:var(--line)]/16" />
        </div>
      </div>
    </PaperCard>
  );
}
