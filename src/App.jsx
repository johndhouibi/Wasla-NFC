import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'
import CustomerTapPage from './pages/CustomerTapPage.jsx'
import PersonalCardPage from './pages/PersonalCardPage.jsx'
import PersonalProfileEditor from './pages/PersonalProfileEditor.jsx'

function NotFound() {
  return (
    <div className="min-h-screen bg-page text-mute flex items-center justify-center text-sm">
      Page not found.
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/owner" element={<OwnerDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/t/:cardCode" element={<CustomerTapPage />} />
        <Route path="/p/:slug" element={<PersonalCardPage />} />
        <Route path="/personal" element={<PersonalProfileEditor />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
