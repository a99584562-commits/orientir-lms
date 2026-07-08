import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { useStore } from './store/store'
import { CoursesList } from './features/admin/CoursesList'
import { CourseEditor } from './features/admin/CourseEditor'
import { Employees } from './features/admin/Employees'
import { Analytics } from './features/admin/Analytics'
import { MyCourses } from './features/learner/MyCourses'
import { CoursePlayer } from './features/learner/CoursePlayer'

function RoleHome() {
  const role = useStore((s) => s.role)
  return <Navigate to={role === 'admin' ? '/admin' : '/learn'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<RoleHome />} />
        <Route path="admin" element={<CoursesList />} />
        <Route path="admin/course/:id" element={<CourseEditor />} />
        <Route path="admin/employees" element={<Employees />} />
        <Route path="admin/analytics" element={<Analytics />} />
        <Route path="learn" element={<MyCourses />} />
        <Route path="learn/course/:courseId" element={<CoursePlayer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
