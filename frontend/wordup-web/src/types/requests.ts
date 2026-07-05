import type { QuizQuestionType, UserRole } from './responses';

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ListQueryParams {
  page?: number;
  limit?: number;
}

export interface TopicListQueryParams extends ListQueryParams {
  topicId?: string;
  level?: string;
}

export interface VocabularyListQueryParams extends ListQueryParams {
  keyword?: string;
  topicId?: string;
  level?: string;
}

export interface SubmitLearningRequest {
  vocabularyId: string;
  status: 'LEARNING' | 'REMEMBERED' | 'DIFFICULT';
  isCorrect: boolean;
}

export interface LearningHistoryQueryParams {
  from?: string;
  to?: string;
}

export interface SubmitReviewRequest {
  vocabularyId: string;
  result: 'HARD' | 'GOOD' | 'EASY';
}

export interface UpdateFavoriteNoteRequest {
  note: string;
  collectionName?: string;
}

export interface SubmitQuizRequest {
  answers: Array<{
    questionId: string;
    selectedAnswer: string;
  }>;
  durationSeconds: number;
}

export interface SubmitMatchingGameRequest {
  pairs: Array<{
    word: string;
    meaning: string;
  }>;
}

export interface ProgressCalendarQueryParams {
  from?: string;
  to?: string;
}

export interface LeaderboardQueryParams {
  limit?: number;
}

export interface AdminUserListQueryParams extends ListQueryParams {
  keyword?: string;
  role?: UserRole;
}

export interface UpdateUserStatusRequest {
  isActive: boolean;
}

export interface CreateTopicRequest {
  name: string;
  description?: string;
  iconUrl?: string;
  color?: string;
  level?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateTopicRequest extends Partial<CreateTopicRequest> {}

export interface VocabularyExampleRequest {
  exampleEnglish: string;
  exampleVietnamese: string;
  audioUrl?: string;
}

export interface CreateVocabularyRequest {
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  vietnameseMeaning: string;
  englishDefinition?: string;
  audioUrl?: string;
  imageUrl?: string;
  level?: string;
  difficulty?: number;
  topicId: string;
  isActive?: boolean;
  examples?: VocabularyExampleRequest[];
}

export interface UpdateVocabularyRequest
  extends Partial<Omit<CreateVocabularyRequest, 'topicId'>> {
  topicId?: string;
}

export interface UpdateProfileRequest {
  fullName?: string;
  avatarUrl?: string;
  level?: string;
  dailyGoal?: number;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface SearchSocialUsersQueryParams {
  keyword?: string;
  limit?: number;
}

export interface RespondFriendRequestRequest {
  connectionId: string;
  action: 'ACCEPT' | 'DECLINE';
}

export interface SendChatMessageRequest {
  message: string;
}

export interface ExplainWordRequest {
  word: string;
}

export interface AdminQuizQuestionRequest {
  questionText: string;
  questionType: QuizQuestionType;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string | null;
}

export interface CreateQuizRequest {
  title: string;
  description?: string | null;
  topicId?: string | null;
  level?: string | null;
  isActive?: boolean;
  questions: AdminQuizQuestionRequest[];
}

export interface UpdateQuizRequest extends Partial<Omit<CreateQuizRequest, 'questions'>> {
  questions?: AdminQuizQuestionRequest[];
}

export interface MatchingGameItemRequest {
  word: string;
  meaning: string;
}

export interface CreateMatchingGameRequest {
  title: string;
  topicId?: string | null;
  level?: string | null;
  isActive?: boolean;
  items: MatchingGameItemRequest[];
}

export interface UpdateMatchingGameRequest
  extends Partial<Omit<CreateMatchingGameRequest, 'items'>> {
  items?: MatchingGameItemRequest[];
}

export interface CreateAchievementRequest {
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  conditionType: string;
  conditionValue: number;
  isActive?: boolean;
}

export interface UpdateAchievementRequest extends Partial<CreateAchievementRequest> {}
