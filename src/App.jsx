import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'
import CustomerTapPage from './pages/CustomerTapPage.jsx'
import PersonalCardPage from './pages/PersonalCardPage.jsx'
import PersonalProfileEditor from './pages/PersonalProfileEditor.jsx'
import useAdminStatus from './lib/useAdminStatus.js'
import AdminLogin from './pages/AdminLogin.jsx'
import AccessDenied from './components/AccessDenied.jsx'

function NotFound() {
  return (
    <div className="min-h-screen bg-page text-mute flex items-center justify-center text-sm">
      Page not found.
    </div>
  )
}

// /admin has its own login. Any account that is not the admin gets "Access denied".
function AdminRoute() {
  const { loading, session, isAdmin } = useAdminStatus()
  if (loading) return <div className="min-h-screen bg-page" />
  if (!session) return <AdminLogin />
  if (!isAdmin) {
    return (
      <AccessDenied
        title="Access denied"
        text="This area is reserved for the Wasla administrator."
        links={[{ href: '/', label: 'Back to the website' }]}
      />
    )
  }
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
