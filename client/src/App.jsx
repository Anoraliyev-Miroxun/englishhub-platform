import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './lib/auth.jsx';
import Layout from './components/Layout.jsx';
import { PageLoader } from './components/ui.jsx';
import Landing from './pages/Landing.jsx';
import { Login, Register } from './pages/Auth.jsx';
import StudentHome from './pages/student/StudentHome.jsx';
import Course from './pages/student/Course.jsx';
import LessonPage from './pages/student/LessonPage.jsx';
import Results from './pages/student/Results.jsx';
import Words from './pages/student/Words.jsx';
import Leaderboard from './pages/student/Leaderboard.jsx';
import Placement from './pages/student/Placement.jsx';
import LevelExam, { LevelExamAttempt } from './pages/student/LevelExam.jsx';
import Chat from './pages/Chat.jsx';
import Live from './pages/Live.jsx';
import Materials from './pages/Materials.jsx';
import TranslatorPage from './pages/TranslatorPage.jsx';
import Profile from './pages/Profile.jsx';
import Announcements from './pages/Announcements.jsx';
import TeacherHome from './pages/teacher/TeacherHome.jsx';
import Students from './pages/teacher/Students.jsx';
import Review from './pages/teacher/Review.jsx';
import Homework from './pages/teacher/Homework.jsx';
import Rewards from './pages/student/Rewards.jsx';
import Exchanges from './pages/admin/Exchanges.jsx';
import Assignments from './pages/teacher/Assignments.jsx';
import AssignmentEditor from './pages/teacher/AssignmentEditor.jsx';
import AssignmentResults from './pages/teacher/AssignmentResults.jsx';
import DailyPlan from './pages/teacher/DailyPlan.jsx';
import Tasks from './pages/student/Tasks.jsx';
import Mock from './pages/student/Mock.jsx';
import MockAttempt from './pages/MockAttempt.jsx';
import MockReview from './pages/teacher/MockReview.jsx';
import TaskPage from './pages/student/TaskPage.jsx';
import Lessons from './pages/teacher/Lessons.jsx';
import AdminHome from './pages/admin/AdminHome.jsx';
import Users from './pages/admin/Users.jsx';
import Groups from './pages/admin/Groups.jsx';

const Only = ({ roles, children }) => {
  const { user } = useAuth();
  return roles.includes(user.role) ? children : <Navigate to="/" replace />;
};

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-full items-center justify-center"><PageLoader /></div>;

  if (!user)
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );

  const home = { student: <StudentHome />, teacher: <TeacherHome />, admin: <AdminHome />, superadmin: <AdminHome /> }[user.role];
  const staff = ['teacher', 'admin', 'superadmin'];
  const admins = ['admin', 'superadmin'];

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={home} />
        <Route path="course" element={<Only roles={['student']}><Course /></Only>} />
        <Route path="lesson/:id" element={<LessonPage />} />
        <Route path="results" element={<Only roles={['student']}><Results /></Only>} />
        <Route path="words" element={<Words />} />
        <Route path="placement" element={<Placement />} />
        <Route path="level-exam" element={<Only roles={['student']}><LevelExam /></Only>} />
        <Route path="level-exam/:id" element={<LevelExamAttempt />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="rewards" element={<Only roles={['student']}><Rewards /></Only>} />
        <Route path="chat" element={<Chat />} />
        <Route path="live" element={<Live />} />
        <Route path="materials" element={<Materials />} />
        <Route path="translator" element={<TranslatorPage />} />
        <Route path="profile" element={<Profile />} />
        <Route path="announcements" element={<Only roles={staff}><Announcements /></Only>} />
        <Route path="students" element={<Only roles={staff}><Students /></Only>} />
        <Route path="review" element={<Only roles={staff}><Review /></Only>} />
        <Route path="homework" element={<Only roles={staff}><Homework /></Only>} />
        <Route path="plan" element={<Only roles={staff}><DailyPlan /></Only>} />
        <Route path="assignments" element={<Only roles={staff}><Assignments /></Only>} />
        <Route path="assignments/new" element={<Only roles={staff}><AssignmentEditor /></Only>} />
        <Route path="assignments/:id/edit" element={<Only roles={staff}><AssignmentEditor /></Only>} />
        <Route path="assignments/:id/results" element={<Only roles={staff}><AssignmentResults /></Only>} />
        <Route path="tasks" element={<Only roles={['student']}><Tasks /></Only>} />
        <Route path="tasks/:id" element={<Only roles={['student']}><TaskPage /></Only>} />
        <Route path="mock" element={user.role === 'student' ? <Mock /> : <MockReview />} />
        <Route path="mock/:id" element={<MockAttempt />} />
        <Route path="lessons" element={<Only roles={staff}><Lessons /></Only>} />
        <Route path="users" element={<Only roles={admins}><Users /></Only>} />
        <Route path="exchanges" element={<Only roles={admins}><Exchanges /></Only>} />
        <Route path="groups" element={<Only roles={admins}><Groups /></Only>} />
        <Route path="login" element={<Navigate to="/" replace />} />
        <Route path="register" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
