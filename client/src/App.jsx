import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CustomerPage from './pages/CustomerPage';
import DriverPage from './pages/DriverPage';
import ManagerPage from './pages/ManagerPage';

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            🚛 SmartChain
            <span>AI Logistics Platform</span>
          </div>
          <ul className="sidebar-nav">
            <li>
              <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''} end>
                📊 <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/manager" className={({ isActive }) => isActive ? 'active' : ''}>
                🏢 <span>Manager</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/driver" className={({ isActive }) => isActive ? 'active' : ''}>
                🚗 <span>Driver</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/customer" className={({ isActive }) => isActive ? 'active' : ''}>
                📦 <span>Customer</span>
              </NavLink>
            </li>
          </ul>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/manager" element={<ManagerPage />} />
            <Route path="/driver" element={<DriverPage />} />
            <Route path="/customer" element={<CustomerPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
