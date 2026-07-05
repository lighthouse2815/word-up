export type UserRole = 'STUDENT' | 'ADMIN';
export type QuizQuestionType =
  | 'CHOOSE_MEANING'
  | 'CHOOSE_WORD'
  | 'FILL_BLANK'
  | 'LISTENING';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  role: UserRole;
  level: string | null;
  dailyGoal: number;
  currentStreak: number;
  totalXp: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export interface TopicSummary {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  color: string | null;
  level: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VocabularyExample {
  id: string;
  exampleEnglish: string;
  exampleVietnamese: string;
  audioUrl: string | null;
  createdAt: string;
}

export interface VocabularyProgress {
  id: string;
  userId: string;
  vocabularyId: string;
  status: 'NEW' | 'LEARNING' | 'REMEMBERED' | 'DIFFICULT';
  reviewCount: number;
  correctCount: number;
  wrongCount: number;
  easeLevel: number;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VocabularySummary {
  id: string;
  word: string;
  phonetic: string | null;
  partOfSpeech: string | null;
  vietnameseMeaning: string;
  englishDefinition: string | null;
  audioUrl: string | null;
  imageUrl: string | null;
  level: string | null;
  difficulty: number;
  topicId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  topic?: TopicSummary | null;
}

export interface VocabularyDetail extends VocabularySummary {
  topic: TopicSummary | null;
  examples: VocabularyExample[];
  progress?: VocabularyProgress | null;
}

export interface TopicVocabularyList {
  topic: TopicSummary;
  items: VocabularySummary[];
  pagination: PaginationMeta;
}

export interface LearningTodayResponse {
  dailyGoal: number;
  total: number;
  items: VocabularyDetail[];
}

export interface LearningSubmitResponse {
  progress: VocabularyProgress;
  xpEarned: number;
}

export interface StudyLogEntry {
  id?: string;
  date: string;
  newWordsLearned: number;
  wordsReviewed: number;
  quizzesDone: number;
  gamesPlayed: number;
  xpEarned: number;
}

export interface ReviewDueResponse {
  total: number;
  limit: number;
  items: VocabularyDetail[];
}

export interface FavoriteEntry {
  id: string;
  userId: string;
  vocabularyId: string;
  note: string | null;
  collectionName: string | null;
  createdAt: string;
  vocabulary: VocabularyDetail;
}

export interface QuizSummary {
  id: string;
  title: string;
  description: string | null;
  topicId: string | null;
  level: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  topic: TopicSummary | null;
  questionCount: number;
}

export interface QuizQuestionPublic {
  id: string;
  questionText: string;
  questionType: QuizQuestionType;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  createdAt: string;
}

export interface AdminQuizQuestion extends QuizQuestionPublic {
  correctAnswer: string;
  explanation: string | null;
}

export interface QuizDetail {
  id: string;
  title: string;
  description: string | null;
  topicId: string | null;
  level: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  topic: TopicSummary | null;
  questions: QuizQuestionPublic[];
}

export interface AdminQuizDetail extends Omit<QuizDetail, 'questions'> {
  questions: AdminQuizQuestion[];
}

export interface QuizWrongAnswer {
  questionId: string;
  questionText: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  explanation: string | null;
}

export interface QuizSubmitResult {
  score: number;
  total: number;
  xpEarned: number;
  correctAnswers: number;
  wrongAnswers: QuizWrongAnswer[];
}

export interface MatchingGameSummary {
  id: string;
  title: string;
  topicId: string | null;
  level: string | null;
  isActive: boolean;
  createdAt: string;
  topic: TopicSummary | null;
  itemCount: number;
}

export interface MatchingGameItem {
  id: string;
  word: string;
  meaning: string;
}

export interface MatchingGameDetail {
  id: string;
  title: string;
  topicId: string | null;
  level: string | null;
  isActive: boolean;
  createdAt: string;
  topic: TopicSummary | null;
  items: MatchingGameItem[];
}

export interface MatchingGameWrongPair {
  word: string;
  selectedMeaning: string | null;
  correctMeaning: string;
}

export interface MatchingGameSubmitResult {
  score: number;
  total: number;
  xpEarned: number;
  correctPairs: number;
  wrongPairs: MatchingGameWrongPair[];
}

export interface ProgressOverview {
  totalLearnedWords: number;
  rememberedWords: number;
  difficultWords: number;
  favoriteWords: number;
  currentStreak: number;
  totalXp: number;
  quizAccuracy: number;
  todayGoalProgress: number;
}

export type SocialRelationshipStatus =
  | 'SELF'
  | 'NONE'
  | 'PENDING_SENT'
  | 'PENDING_RECEIVED'
  | 'FRIENDS';

export interface SocialRelationship {
  status: SocialRelationshipStatus;
  connectionId: string | null;
  requestedById: string | null;
  canSendRequest: boolean;
  canMessage: boolean;
}

export interface SocialUserSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  level: string | null;
  currentStreak: number;
  totalXp: number;
  createdAt: string;
}

export interface CommunityUser extends SocialUserSummary {
  relationship: SocialRelationship;
}

export interface FriendListEntry {
  connectionId: string;
  friendsSince: string;
  user: SocialUserSummary;
}

export interface FriendRequestEntry {
  connectionId: string;
  createdAt: string;
  requestedById: string;
  user: SocialUserSummary;
}

export interface FriendRequestsResponse {
  incoming: FriendRequestEntry[];
  outgoing: FriendRequestEntry[];
}

export interface PublicProfileTopicProgress {
  topicId: string;
  topicName: string;
  totalWords: number;
  learnedWords: number;
  percent: number;
}

export interface PublicProfileAchievement {
  id: string;
  name: string;
  iconUrl: string | null;
  earnedAt: string;
}

export interface PublicProfileStats {
  totalLearnedWords: number;
  rememberedWords: number;
  favoriteWords: number;
  achievementCount: number;
  quizAttempts: number;
  studyDays: number;
}

export interface PublicProfileResponse {
  user: SocialUserSummary;
  relationship: SocialRelationship;
  stats: PublicProfileStats;
  recentAchievements: PublicProfileAchievement[];
  topTopics: PublicProfileTopicProgress[];
}

export interface SocialChatMessage {
  id: string;
  message: string;
  createdAt: string;
  user: SocialUserSummary;
}

export interface DirectChatMessage {
  id: string;
  senderId: string;
  recipientId: string;
  message: string;
  createdAt: string;
}

export interface DirectChatConversation {
  friend: SocialUserSummary;
  messages: DirectChatMessage[];
}

export interface LeaderboardEntry {
  rank: number;
  isCurrentUser: boolean;
  id: string;
  fullName: string;
  avatarUrl: string | null;
  level: string | null;
  currentStreak: number;
  totalXp: number;
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
}

export interface TopicProgress {
  topicId: string;
  topicName: string;
  totalWords: number;
  learnedWords: number;
  percent: number;
}

export interface AchievementStatus {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  conditionType: string;
  conditionValue: number;
  isEarned: boolean;
  earnedAt: string | null;
}

export interface AchievementsResponse {
  achievements: AchievementStatus[];
}

export interface AdminAchievement {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  conditionType: string;
  conditionValue: number;
  isActive: boolean;
}

export interface AdminStatistics {
  totalUsers: number;
  totalTopics: number;
  totalVocabularies: number;
  totalQuizzes: number;
  totalGames: number;
  totalStudyLogs: number;
}

export interface ExplainWordResponse {
  word: string;
  explanationVi: string;
  examples: Array<{
    english: string;
    vietnamese: string;
  }>;
  tip: string;
}
