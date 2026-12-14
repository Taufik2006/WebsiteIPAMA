import { Outlet } from 'react-router-dom'
import { AdminAuthProvider } from '../contexts/AdminAuthContext.jsx'
import './AdminLayout.css'

function AdminLayout() {
  return (
    <AdminAuthProvider>
      <div className="admin-app">
        <Outlet />
      </div>
    </AdminAuthProvider>
  )
}

export default AdminLayout
