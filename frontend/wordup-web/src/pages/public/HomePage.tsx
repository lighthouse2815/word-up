import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenText, BrainCircuit, ChartColumn, Sparkles } from 'lucide-react';

import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';

const primaryLinkClassName =
  'inline-flex items-center justify-center rounded-full border-2 border-[color:var(--ink)] bg-[color:var(--ink)] px-5 py-3 text-sm font-semibold text-[color:var(--paper)] transition-transform duration-150 hover:-translate-y-0.5';

const secondaryLinkClassName =
  'inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-white px-5 py-3 text-sm font-semibold text-[color:var(--ink)] transition-transform duration-150 hover:-translate-y-0.5';

const featureCards = [
  {
    title: 'Học từ mỗi ngày',
    description:
      'Nhận danh sách từ mới vừa đủ để duy trì nhịp học nhẹ nhàng mà đều đặn.',
    icon: BookOpenText,
    colorClassName: 'bg-[color:var(--yellow)]/78',
  },
  {
    title: 'Flashcard & Quiz',
    description:
      'Ôn tập bằng flashcard, quiz và game matching để ghi nhớ sâu hơn.',
    icon: BrainCircuit,
    colorClassName: 'bg-[color:var(--blue)]/72',
  },
  {
    title: 'Theo dõi tiến độ',
    description:
      'Theo dõi streak, XP và từng chủ đề bạn đã chinh phục trong sổ học của mình.',
    icon: ChartColumn,
    colorClassName: 'bg-[color:var(--green)]/75',
  },
];

export function HomePage() {
  return (
    <div className="notebook-shell">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_340px] lg:items-center">
          <section className="space-y-7">
            <StickyNote className="inline-flex" tone="pink">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/70">
                Welcome To WordUp
              </span>
            </StickyNote>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-black leading-[1.02] text-[color:var(--ink)] sm:text-6xl lg:text-7xl">
                Cuốn sổ học từ vựng nhỏ xinh dành cho mỗi ngày của bạn.
              </h1>
              <p className="max-w-2xl text-base leading-8 text-[color:var(--ink-soft)]">
                WordUp giúp bạn học từ mới bằng một trải nghiệm nhẹ, vui và có nhịp:
                mở sổ, học vài từ, ôn lại đúng lúc, rồi nhìn tiến độ lớn lên từng ngày.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link className={primaryLinkClassName} to="/register">
                Bắt đầu học
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link className={secondaryLinkClassName} to="/login">
                Đăng nhập
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {featureCards.map((card) => {
                const Icon = card.icon;

                return (
                  <PaperCard key={card.title} className={`space-y-3 ${card.colorClassName}`}>
                    <Icon className="h-7 w-7 text-[color:var(--ink)]" />
                    <div>
                      <h2 className="text-xl font-black">{card.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]/75">
                        {card.description}
                      </p>
                    </div>
                  </PaperCard>
                );
              })}
            </div>
          </section>

          <PaperCard className="space-y-5 bg-white/85">
            <div className="rounded-[24px] bg-[color:var(--paper-alt)] px-5 py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
                Notebook Mood
              </p>
              <h2 className="mt-2 text-3xl font-black">Nhỏ thôi, nhưng đều.</h2>
              <p className="mt-3 text-sm leading-7 text-[color:var(--ink-soft)]">
                Mỗi ngày vài từ mới, vài lượt ôn, vài câu quiz. Không quá tải, nhưng đủ
                để bạn tiến lên thật.
              </p>
            </div>

            <div className="grid gap-3">
              <StickyNote tone="yellow">
                <p className="text-sm font-semibold">Từ mới hôm nay</p>
                <p className="mt-1 text-sm text-[color:var(--ink)]/72">
                  Gọn, rõ, dễ quay lại học tiếp.
                </p>
              </StickyNote>
              <StickyNote tone="blue">
                <p className="text-sm font-semibold">Quiz nhỏ cuối buổi</p>
                <p className="mt-1 text-sm text-[color:var(--ink)]/72">
                  Nhắc lại nhanh để nhớ lâu hơn.
                </p>
              </StickyNote>
              <StickyNote tone="green">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="text-sm leading-6 text-[color:var(--ink)]/78">
                    Giữ streak của bạn bằng những phiên học ngắn nhưng đều đặn.
                  </p>
                </div>
              </StickyNote>
            </div>
          </PaperCard>
        </div>
      </div>
    </div>
  );
}
