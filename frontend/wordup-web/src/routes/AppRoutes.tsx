import {
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
  type ReactElement,
} from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AdminRoute } from '../components/layout/AdminRoute';
import { AdminLayout } from '../components/layout/AdminLayout';
import { LoadingState } from '../components/common/LoadingState';
import { PaperCard } from '../components/common/PaperCard';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { StudentLayout } from '../components/layout/StudentLayout';
import {
  AchievementsPage,
  AdminAchievementsPage,
  AdminDashboardPage,
  AdminGamesPage,
  AdminQuizzesPage,
  AdminSettingsPage,
  AdminStatisticsPage,
  AdminTopicsPage,
  AdminUsersPage,
  AdminVocabulariesPage,
  AiAssistantPage,
  FavoritesPage,
  FlashcardsPage,
  ForgotPasswordPage,
  CommunityPage,
  ChatPage,
  HomePage,
  LeaderboardPage,
  LoginPage,
  MatchingGamePage,
  PublicProfilePage,
  ProfilePage,
  PracticeLabPage,
  ProgressPage,
  QuizDetailPage,
  QuizzesPage,
  RegisterPage,
  ReviewPage,
  StudentDashboardPage,
  StudyPlanPage,
  TopicDetailPage,
  TopicsPage,
  VocabularyDetailPage,
} from './lazyPages';

type LazyPageComponent = LazyExoticComponent<ComponentType>;

function PublicRouteFallback({ label }: { label: string }) {
  return (
    <div className="notebook-shell">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="w-full max-w-2xl">
          <PaperCard className="bg-white/88">
            <LoadingState label={label} />
          </PaperCard>
        </div>
      </div>
    </div>
  );
}

function LayoutRouteFallback({ label }: { label: string }) {
  return <LoadingState label={label} />;
}

function renderLazyPage(
  Page: LazyPageComponent,
  label: string,
  scope: 'public' | 'app' = 'app',
): ReactElement {
  return (
    <Suspense
      fallback={
        scope === 'public' ? (
          <PublicRouteFallback label={label} />
        ) : (
          <LayoutRouteFallback label={label} />
        )
      }
    >
      <Page />
    </Suspense>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={renderLazyPage(HomePage, 'Dang mo trang chu...', 'public')}
      />
      <Route
        path="/login"
        element={renderLazyPage(LoginPage, 'Dang mo trang dang nhap...', 'public')}
      />
      <Route
        path="/register"
        element={renderLazyPage(RegisterPage, 'Dang mo trang dang ky...', 'public')}
      />
      <Route
        path="/forgot-password"
        element={renderLazyPage(
          ForgotPasswordPage,
          'Dang mo trang quen mat khau...',
          'public',
        )}
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route
            path="dashboard"
            element={renderLazyPage(StudentDashboardPage, 'Dang mo dashboard...')}
          />
          <Route
            path="topics"
            element={renderLazyPage(TopicsPage, 'Dang mo danh sach chu de...')}
          />
          <Route
            path="topics/:id"
            element={renderLazyPage(TopicDetailPage, 'Dang mo chi tiet chu de...')}
          />
          <Route
            path="vocabularies/:id"
            element={renderLazyPage(
              VocabularyDetailPage,
              'Dang mo chi tiet tu vung...',
            )}
          />
          <Route
            path="flashcards"
            element={renderLazyPage(FlashcardsPage, 'Dang mo flashcards...')}
          />
          <Route
            path="review"
            element={renderLazyPage(ReviewPage, 'Dang mo trang on tap...')}
          />
          <Route
            path="practice-lab"
            element={renderLazyPage(PracticeLabPage, 'Dang mo practice lab...')}
          />
          <Route
            path="quizzes"
            element={renderLazyPage(QuizzesPage, 'Dang mo danh sach quiz...')}
          />
          <Route
            path="quizzes/:id"
            element={renderLazyPage(QuizDetailPage, 'Dang mo chi tiet quiz...')}
          />
          <Route
            path="games/matching"
            element={renderLazyPage(
              MatchingGamePage,
              'Dang mo tro choi ghep doi...',
            )}
          />
          <Route
            path="favorites"
            element={renderLazyPage(FavoritesPage, 'Dang mo danh sach yeu thich...')}
          />
          <Route
            path="study-plan"
            element={renderLazyPage(StudyPlanPage, 'Dang mo study plan...')}
          />
          <Route
            path="progress"
            element={renderLazyPage(ProgressPage, 'Dang mo trang tien do...')}
          />
          <Route
            path="achievements"
            element={renderLazyPage(
              AchievementsPage,
              'Dang mo danh sach thanh tich...',
            )}
          />
          <Route
            path="community"
            element={renderLazyPage(CommunityPage, 'Đang mở trang cộng đồng...')}
          />
          <Route
            path="community/:id"
            element={renderLazyPage(PublicProfilePage, 'Đang mở hồ sơ công khai...')}
          />
          <Route
            path="chat"
            element={renderLazyPage(ChatPage, 'Đang mở khu vực chat của bạn...')}
          />
          <Route
            path="leaderboard"
            element={renderLazyPage(LeaderboardPage, 'Đang mở bảng xếp hạng...')}
          />
          <Route
            path="profile"
            element={renderLazyPage(ProfilePage, 'Dang mo ho so ca nhan...')}
          />
          <Route
            path="ai-assistant"
            element={renderLazyPage(AiAssistantPage, 'Dang mo AI Assistant...')}
          />
        </Route>
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route
            path="dashboard"
            element={renderLazyPage(AdminDashboardPage, 'Dang mo admin dashboard...')}
          />
          <Route
            path="users"
            element={renderLazyPage(AdminUsersPage, 'Dang mo user management...')}
          />
          <Route
            path="topics"
            element={renderLazyPage(AdminTopicsPage, 'Dang mo topic management...')}
          />
          <Route
            path="vocabularies"
            element={renderLazyPage(
              AdminVocabulariesPage,
              'Dang mo vocabulary management...',
            )}
          />
          <Route
            path="quizzes"
            element={renderLazyPage(AdminQuizzesPage, 'Dang mo quiz management...')}
          />
          <Route
            path="games"
            element={renderLazyPage(AdminGamesPage, 'Dang mo game management...')}
          />
          <Route
            path="achievements"
            element={renderLazyPage(
              AdminAchievementsPage,
              'Dang mo achievement management...',
            )}
          />
          <Route
            path="statistics"
            element={renderLazyPage(
              AdminStatisticsPage,
              'Dang mo thong ke admin...',
            )}
          />
          <Route
            path="settings"
            element={renderLazyPage(AdminSettingsPage, 'Dang mo admin settings...')}
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
