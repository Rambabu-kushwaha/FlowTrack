import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout() {
  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Fixed Sidebar */}
      <div className="fixed left-0 top-0 h-screen z-30">
        <Sidebar />
      </div>
      
      {/* Main Content Area with Fixed Header */}
      <div className="flex-1 flex flex-col ml-72">
        {/* Fixed Header */}
        <div className="fixed top-0 right-0 left-72 z-20 bg-white shadow-sm">
          <Header />
        </div>
        
        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto pt-20 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
