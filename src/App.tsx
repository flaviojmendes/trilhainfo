import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import './App.css';
import { DevModeBar } from './devmode/DevModeControls';
import HomePage from './pages/HomePage';
import ReactGA from 'react-ga4';
import { RouteMetadata } from './seo/RouteMetadata';
import E404Page from './pages/E404Page';
import MainLayout from './components/layouts/MainLayout';

const RoadmapPage = lazy(() => import('./pages/RoadmapPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const NewRoadmapPage = lazy(() => import('./pages/NewRoadmap'));
const CustomRoadmapPage = lazy(() => import('./pages/CustomRoadmapPage'));
const GuidePage = lazy(() => import('./pages/GuidePage'));
const GuidesPage = lazy(() => import('./pages/GuidesPage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const LessonsPage = lazy(() => import('./pages/LessonsPage'));
const LessonCoursePage = lazy(() => import('./pages/LessonCoursePage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const HorizontalRoadmapPage = lazy(() => import('./pages/HorizontalRoadmapPage'));

const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const CoursePage = lazy(() => import('./pages/CoursePage'));
const UserPage = lazy(() => import('./pages/UserPage'));

function App() {
  ReactGA.initialize('G-GQDL3TBPEZ');
  ReactGA.send({
    hitType: 'pageview',
    page: window.location.pathname + window.location.search,
  });
  return (
    <>
      <RouteMetadata />
      <Suspense
        fallback={
          <p role="status" className="roadmap-loading">
            Carregando página…
          </p>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/roadmap/:name" element={<RoadmapPage />} />
          <Route path="/course/:name" element={<CoursePage />} />
          <Route path="/profile" element={<UserPage />} />

          <Route path="/hroadmap/:name" element={<HorizontalRoadmapPage />} />
          <Route path="/roadmap/view/:roadmapId" element={<CustomRoadmapPage />} />
          <Route path="/roadmap/v/:roadmapId" element={<CustomRoadmapPage />} />
          <Route path="/new-roadmap" element={<NewRoadmapPage />} />
          <Route path="/edit-roadmap/:roadmapId" element={<NewRoadmapPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/guias" element={<GuidesPage />} />
          <Route path="/guide/:guide" element={<GuidePage />} />
          <Route path="/aulas" element={<LessonsPage />} />
          <Route path="/aulas/:trilha" element={<LessonCoursePage />} />
          <Route path="/aula/:lesson" element={<LessonPage />} />
          <Route path="/progresso" element={<ProgressPage />} />
          <Route path="/blog/:title" element={<BlogPostPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route
            path="*"
            element={
              <MainLayout>
                <E404Page />
              </MainLayout>
            }
          />
        </Routes>
      </Suspense>
      <DevModeBar />
    </>
  );
}

export default App;
