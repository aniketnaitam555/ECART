import { Sidebar } from 'lucide-react'
import React from 'react'
import { Outlet } from 'react-router-dom'
import AdminDashboard from './AdminDashboard'

const Dashboard = () => {
  return (
    <div className='flex'>
      <AdminDashboard/>
      <div className='flex-1'>
        <Outlet/>
      </div>
    </div>
  )
}

export default Dashboard