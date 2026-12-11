import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'
import CustomerTapPage from './pages/CustomerTapPage.jsx'
import PersonalCardPage from './pages/PersonalCardPage.jsx'
import PersonalProfileEditor from './pages/PersonalProfileEditor.jsx'
import useAdminStatus from './lib/useAdminStatus.js'

function NotFound() {
  return (
    <div className="min-h-screen bg-page text-mute flex items-center justify-center text-sm">
      Page not found.
    </div>
  )
}

// Everyone except the admin account sees an ordinary "page not found" here:
// no login form, no hint that an admin area exists.
function AdminRoute() {
  const { loading, isAdmin } = useAdminStatus()
  if (loading) return <div className="min-h-screen bg-page" />
  if (!isAdmin) return <NotFound />
  return <AdminDashboard />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/owner" element={<OwnerDashboard />} />
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="/t/:cardCode" element={<CustomerTapPage />} />
        <Route path="/p/:slug" element={<PersonalCardPage />} />
        <Route path="/personal" element={<PersonalProfileEditor />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
