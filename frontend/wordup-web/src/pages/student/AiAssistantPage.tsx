import { useState } from 'react';
import { BookOpenText, SendHorizontal, Sparkles } from 'lucide-react';

import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { useExplainWordMutation } from '../../features/ai/aiApi';
import type { ExplainWordResponse } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

type ChatMessage =
  | {
      id: string;
      role: 'user';
      type: 'text';
      text: string;
    }
  | {
      id: string;
      role: 'assistant';
      type: 'text';
      text: string;
    }
  | {
      id: string;
      role: 'assistant';
      type: 'explanation';
      payload: ExplainWordResponse;
    };

const starterWords = ['curious', 'routine', 'deadline', 'passport'];
const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';

function createId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function AiAssistantPage() {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: createId(),
      role: 'assistant',
      type: 'text',
      text: 'Nhap mot tu tieng Anh, minh se goi backend va tra ve giai thich bang tieng Viet.',
    },
  ]);
  const [explainWord, { isLoading }] = useExplainWordMutation();

  async function handleSend(nextPrompt?: string): Promise<void> {
    const normalizedPrompt = (nextPrompt ?? prompt).trim();
    if (!normalizedPrompt) {
      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        id: createId(),
        role: 'user',
        type: 'text',
        text: normalizedPrompt,
      },
    ]);
    setPrompt('');

    try {
      const response = await explainWord({
        word: normalizedPrompt,
      }).unwrap();

      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: 'assistant',
          type: 'explanation',
          payload: response,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          role: 'assistant',
          type: 'text',
          text: `Minh chua giai thich duoc tu nay luc nay. ${getApiErrorMessage(
            error,
            'Backend AI dang gap loi, vui long thu lai sau.',
          )}`,
        },
      ]);
    }
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="AI Assistant"
        title="Notebook AI Assistant da noi vao backend that"
        description="Trang nay goi POST /ai/explain-word qua RTK Query, hien thi giai thich bang tieng Viet, vi du Anh - Viet, va tip ghi nho ngay trong giao dien notebook pastel."
        meta={
          <StickyNote className="rotate-0" tone="green">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Status
            </p>
            <p className="mt-2 text-lg font-black">Live API</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <PaperCard className="space-y-5 bg-white/92">
          <div className="space-y-3">
            {messages.map((message) => {
              if (message.type === 'explanation') {
                return (
                  <div
                    key={message.id}
                    className="max-w-[96%] rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/88 px-4 py-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/56">
                          AI explanation
                        </p>
                        <p className="mt-2 text-2xl font-black text-[color:var(--ink)]">
                          {message.payload.word}
                        </p>
                      </div>
                      <div className="rounded-[18px] bg-white/86 p-3">
                        <Sparkles className="h-5 w-5 text-[color:var(--ink)]" />
                      </div>
                    </div>

                    <div className="mt-4 space-y-4 text-sm leading-7 text-[color:var(--ink)]/78">
                      <div className="rounded-[18px] bg-white/84 px-4 py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/56">
                          Explanation
                        </p>
                        <p className="mt-2">{message.payload.explanationVi}</p>
                      </div>

                      <div className="rounded-[18px] bg-white/84 px-4 py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/56">
                          Examples
                        </p>
                        <div className="mt-3 space-y-3">
                          {message.payload.examples.map((example, index) => (
                            <div
                              key={`${message.id}-example-${index}`}
                              className="rounded-[16px] border border-[color:var(--line)]/16 bg-[color:var(--blue)]/18 px-4 py-3"
                            >
                              <p className="font-semibold text-[color:var(--ink)]">
                                {example.english}
                              </p>
                              <p className="mt-1 text-[color:var(--ink)]/72">
                                {example.vietnamese}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[18px] bg-[color:var(--pink)]/18 px-4 py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/56">
                          Tip
                        </p>
                        <p className="mt-2">{message.payload.tip}</p>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={message.id}
                  className={`max-w-[90%] rounded-[24px] px-4 py-4 text-sm leading-7 ${
                    message.role === 'user'
                      ? 'ml-auto bg-[color:var(--blue)]/45 text-[color:var(--ink)]'
                      : 'bg-[color:var(--paper)]/82 text-[color:var(--ink)]/78'
                  }`}
                >
                  {message.text}
                </div>
              );
            })}
          </div>

          <div className="space-y-3 rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/56">
              Quick starters
            </p>
            <div className="flex flex-wrap gap-2">
              {starterWords.map((word) => (
                <HandDrawnButton
                  key={word}
                  onClick={() => {
                    setPrompt(word);
                    void handleSend(word);
                  }}
                  size="compact"
                  variant="secondary"
                >
                  {word}
                </HandDrawnButton>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className={inputClassName}
              onChange={(event) => {
                setPrompt(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Nhap mot tu tieng Anh ban muon giai thich..."
              value={prompt}
            />
            <HandDrawnButton
              className="shrink-0 justify-center"
              disabled={isLoading}
              onClick={() => {
                void handleSend();
              }}
            >
              <SendHorizontal className="mr-2 h-4 w-4" />
              {isLoading ? 'Dang gui...' : 'Gui'}
            </HandDrawnButton>
          </div>
        </PaperCard>

        <PaperCard className="space-y-4 bg-[color:var(--paper)]/84">
          <div className="flex items-center gap-3">
            <div className="rounded-[18px] bg-white/84 p-3">
              <BookOpenText className="h-5 w-5 text-[color:var(--ink)]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/56">
                How to use
              </p>
              <p className="text-lg font-black text-[color:var(--ink)]">
                1 word = 1 clean answer
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm leading-7 text-[color:var(--ink)]/74">
            <div className="rounded-[18px] bg-white/82 px-4 py-4">
              Go mot tu nhu <strong>curious</strong>, <strong>deadline</strong>,{' '}
              <strong>routine</strong>.
            </div>
            <div className="rounded-[18px] bg-white/82 px-4 py-4">
              Backend se tra ve explanationVi, 2 examples, va 1 tip ghi nho.
            </div>
            <div className="rounded-[18px] bg-white/82 px-4 py-4">
              Neu API loi, khung chat se hien thong bao de hieu thay vi mot loi ky thuat kho doc.
            </div>
          </div>
        </PaperCard>
      </div>
    </div>
  );
}
