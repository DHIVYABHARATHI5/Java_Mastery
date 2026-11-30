import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import SyllabusPage from './pages/SyllabusPage'
import TopicPage from './pages/TopicPage'
import AnimationsPage from './pages/AnimationsPage'
import PlaygroundPage from './pages/PlaygroundPage'
import QuizPage from './pages/QuizPage'
import PracticePage from './pages/PracticePage'
import InterviewPage from './pages/InterviewPage'
import ProgressPage from './pages/ProgressPage'

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/syllabus" element={<SyllabusPage />} />
        <Route path="/topic/:slug" element={<TopicPage />} />
        <Route path="/animations" element={<AnimationsPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/quiz/:slug" element={<QuizPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/practice/:slug" element={<PracticePage />} />
        <Route path="/interview" element={<InterviewPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}
