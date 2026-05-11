import { Routes, Route } from 'react-router-dom'
import Admin from './pages/admin.jsx'
import Complaints from './pages/Complaints.jsx'
import Login from './pages/login.jsx'
import TrackComplaint from "./pages/TrackComplaint";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Complaints />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<Admin />} />
      <Route
path="/track"
  element={<TrackComplaint />}
/>
    </Routes>
  )
}

export default App
