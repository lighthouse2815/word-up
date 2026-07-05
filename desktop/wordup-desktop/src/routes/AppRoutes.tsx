import { Suspense, type ComponentType, type LazyExoticComponent, type ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAppSelector } from '../app/hooks';
import { LoadingState } from '../components/common/LoadingState';
import { PaperCard } from '../components/common/PaperCard';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthLayout } from '../layouts/AuthLayout';
import { DesktopLayout } from '../layouts/DesktopLayout';
import {
  AchievementsPage,
  AiAssistantPage,
  FavoritesPage,
  FlashcardsPage,
  ForgotPasswordPage,
  LoginPage,
  MatchingGamePage,
  ProfilePage,
  ProgressPage,
  QuizDetailPage,
  QuizzesPage,
  RegisterPage,
  ReviewPage,
  StudentDashboardPage,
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

function RootRedirect() {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (isAuthenticated && user) {
    return <Navigate to="/student/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={renderLazyPage(LoginPage, 'Đang mở trang đăng nhập...', 'public')}
        />
        <Route
          path="/register"
          element={renderLazyPage(RegisterPage, 'Đang mở trang đăng ký...', 'public')}
        />
        <Route
          path="/forgot-password"
          element={renderLazyPage(
            ForgotPasswordPage,
            'Đang mở trang quên mật khẩu...',
            'public',
          )}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/student" element={<DesktopLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route
            path="dashboard"
            element={renderLazyPage(StudentDashboardPage, 'Đang mở dashboard...')}
          />
          <Route
            path="topics"
            element={renderLazyPage(TopicsPage, 'Đang mở danh sách chủ đề...')}
          />
          <Route
            path="topics/:id"
            element={renderLazyPage(TopicDetailPage, 'Đang mở chi tiết chủ đề...')}
          />
          <Route
            path="vocabularies/:id"
            element={renderLazyPage(
              VocabularyDetailPage,
              'Đang mở chi tiết từ vựng...',
            )}
          />
          <Route
            path="flashcards"
            element={renderLazyPage(FlashcardsPage, 'Đang mở flashcards...')}
          />
          <Route
            path="review"
            element={renderLazyPage(ReviewPage, 'Đang mở trang ôn tập...')}
          />
          <Route
            path="quizzes"
            element={renderLazyPage(QuizzesPage, 'Đang mở danh sách quiz...')}
          />
          <Route
            path="quizzes/:id"
            element={renderLazyPage(QuizDetailPage, 'Đang mở chi tiết quiz...')}
          />
          <Route
            path="games/matching"
            element={renderLazyPage(
              MatchingGamePage,
              'Đang mở trò chơi ghép đôi...',
            )}
          />
          <Route
            path="favorites"
            element={renderLazyPage(FavoritesPage, 'Đang mở danh sách yêu thích...')}
          />
          <Route
            path="progress"
            element={renderLazyPage(ProgressPage, 'Đang mở trang tiến độ...')}
          />
          <Route
            path="achievements"
            element={renderLazyPage(
              AchievementsPage,
              'Đang mở danh sách thành tích...',
            )}
          />
          <Route
            path="profile"
            element={renderLazyPage(ProfilePage, 'Đang mở hồ sơ cá nhân...')}
          />
          <Route
            path="ai-assistant"
            element={renderLazyPage(AiAssistantPage, 'Đang mở AI Assistant...')}
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
