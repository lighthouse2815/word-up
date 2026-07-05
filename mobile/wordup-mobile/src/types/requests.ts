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

export interface ExplainWordRequest {
  word: string;
}
