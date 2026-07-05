import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TextField } from '../../components/common/TextField';
import { useExplainWordMutation } from '../../features/ai/aiApi';
import { colors, spacing } from '../../theme/tokens';
import type { ExplainWordResponse } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

type ConversationItem = {
  id: string;
  prompt: string;
  response: ExplainWordResponse;
};

export function AiAssistantScreen() {
  const [word, setWord] = useState('');
  const [conversation, setConversation] = useState<ConversationItem[]>([]);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [explainWord, { isLoading }] = useExplainWordMutation();

  async function handleExplain(): Promise<void> {
    const normalizedWord = word.trim();

    if (!normalizedWord) {
      setRequestError('Nhap mot tu tieng Anh de AI giai thich.');
      return;
    }

    setRequestError(null);

    try {
      const response = await explainWord({
        word: normalizedWord,
      }).unwrap();

      setConversation((previous) => [
        ...previous,
        {
          id: `${Date.now()}-${normalizedWord}`,
          prompt: normalizedWord,
          response,
        },
      ]);
      setWord('');
    } catch (error) {
      setRequestError(getApiErrorMessage(error, 'Khong the lay giai thich luc nay.'));
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="AI Assistant"
        title="Word explanation chat"
        description="Nhap mot word, gui POST /ai/explain-word, va xem response duoi dang chat notebook don gian."
      />

      {requestError && conversation.length > 0 ? (
        <FeedbackBanner message={requestError} tone="error" />
      ) : null}

      <PaperCard tone="blue" style={styles.inputCard}>
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          label="Word"
          onChangeText={setWord}
          placeholder="Nhap mot tu tieng Anh..."
          returnKeyType="send"
          value={word}
        />
        <AppButton
          disabled={isLoading}
          label={isLoading ? 'Dang gui...' : 'Giai thich tu'}
          onPress={() => {
            void handleExplain();
          }}
        />
      </PaperCard>

      {requestError && conversation.length === 0 ? (
        <PaperCard tone="pink">
          <ErrorState
            title="AI assistant gap loi"
            description={requestError}
          />
        </PaperCard>
      ) : null}

      {conversation.length === 0 ? (
        isLoading ? (
          <PaperCard tone="yellow" style={styles.pendingCard}>
            <Text style={styles.pendingTitle}>AI dang suy nghi...</Text>
            <Text style={styles.pendingText}>Backend dang xu ly yeu cau giai thich tu.</Text>
          </PaperCard>
        ) : (
          <PaperCard>
            <EmptyState
              title="Chua co hoi thoai nao"
              description="Nhap mot word de bat dau chat voi AI Assistant."
            />
          </PaperCard>
        )
      ) : (
        <View style={styles.chatList}>
          {conversation.map((item) => {
            const examples = item.response.examples.length
              ? item.response.examples
              : [
                  {
                    english: 'Chua co vi du tieng Anh.',
                    vietnamese: 'Chua co vi du tieng Viet.',
                  },
                ];

            return (
              <View key={item.id} style={styles.chatBlock}>
                <View style={styles.userBubble}>
                  <Text style={styles.userLabel}>You</Text>
                  <Text style={styles.userWord}>{item.prompt}</Text>
                </View>

                <PaperCard tone="yellow" style={styles.assistantBubble}>
                  <Text style={styles.assistantLabel}>WordUp AI</Text>
                  <Text style={styles.word}>{item.response.word || item.prompt}</Text>
                  <Text style={styles.explanation}>
                    {item.response.explanationVi || 'AI hien chua tra ve phan giai thich chi tiet cho tu nay.'}
                  </Text>

                  <View style={styles.examplesSection}>
                    <Text style={styles.sectionLabel}>Examples Anh - Viet</Text>
                    {examples.map((example, index) => (
                      <View key={`${item.id}-${index}`} style={styles.exampleItem}>
                        <Text style={styles.exampleEnglish}>{example.english}</Text>
                        <Text style={styles.exampleVietnamese}>{example.vietnamese}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.tipBox}>
                    <Text style={styles.tipLabel}>Tip</Text>
                    <Text style={styles.tipText}>
                      {item.response.tip || 'Chua co tip hoc tu cho response nay.'}
                    </Text>
                  </View>
                </PaperCard>
              </View>
            );
          })}

          {isLoading ? (
            <PaperCard tone="blue" style={styles.pendingCard}>
              <Text style={styles.pendingTitle}>AI dang tra loi...</Text>
              <Text style={styles.pendingText}>Dang tao explanation, examples, va tip cho tu moi.</Text>
            </PaperCard>
          ) : null}
        </View>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  inputCard: {
    gap: spacing.md,
  },
  chatList: {
    gap: spacing.md,
  },
  chatBlock: {
    gap: spacing.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
    borderRadius: 22,
    backgroundColor: 'rgba(184,221,248,0.52)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  userLabel: {
    color: colors.inkSoft,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  userWord: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  assistantBubble: {
    gap: spacing.md,
  },
  assistantLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  word: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
  },
  explanation: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 24,
  },
  examplesSection: {
    gap: spacing.sm,
  },
  sectionLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  exampleItem: {
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.74)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  exampleEnglish: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  exampleVietnamese: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 4,
  },
  tipBox: {
    borderRadius: 18,
    backgroundColor: 'rgba(255,182,200,0.22)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  tipLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  tipText: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 4,
  },
  pendingCard: {
    gap: spacing.xs,
  },
  pendingTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  pendingText: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
});
