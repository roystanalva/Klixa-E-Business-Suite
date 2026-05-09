import { NavLink, Outlet } from 'react-router-dom';

export default function AppLayout() {
  return (
    <div className="app-layout">
      <div className="top-bar">
        <div className="logo">Klixa<span>EBS</span></div>
        <div className="user-info">Klixa E-Business Suite | v2.0</div>
      </div>

      <div className="sidebar">
        <div className="sidebar-section">Dashboard</div>
        <ul className="sidebar-menu">
          <li><NavLink to="/" end><span className="menu-icon">&#9632;</span> Dashboard</NavLink></li>
        </ul>

        <div className="sidebar-section">Order Management</div>
        <ul className="sidebar-menu">
          <li><NavLink to="/quotes"><span className="menu-icon">&#10063;</span> Quotes</NavLink></li>
          <li><NavLink to="/orders"><span className="menu-icon">&#9776;</span> Orders</NavLink></li>
          <li><NavLink to="/inventory"><span className="menu-icon">&#9679;</span> Inventory</NavLink></li>
        </ul>

        <div className="sidebar-section">Purchasing</div>
        <ul className="sidebar-menu">
          <li><NavLink to="/purchase-orders"><span className="menu-icon">&#8593;</span> Purchase Orders</NavLink></li>
          <li><NavLink to="/suppliers"><span className="menu-icon">&#9654;</span> Suppliers</NavLink></li>
        </ul>

        <div className="sidebar-section">Financials</div>
        <ul className="sidebar-menu">
          <li><NavLink to="/accounts"><span className="menu-icon">&#9641;</span> Chart of Accounts</NavLink></li>
          <li><NavLink to="/journal"><span className="menu-icon">&#9998;</span> Journal Entries</NavLink></li>
          <li><NavLink to="/ap"><span className="menu-icon">&#9660;</span> Accounts Payable</NavLink></li>
          <li><NavLink to="/ar"><span className="menu-icon">&#9650;</span> Accounts Receivable</NavLink></li>
        </ul>

        <div className="sidebar-section">Human Resources</div>
        <ul className="sidebar-menu">
          <li><NavLink to="/employees"><span className="menu-icon">&#9633;</span> Employees</NavLink></li>
          <li><NavLink to="/departments"><span className="menu-icon">&#9632;</span> Departments</NavLink></li>
        </ul>

        <div className="sidebar-section">Reports</div>
        <ul className="sidebar-menu">
          <li><NavLink to="/reports"><span className="menu-icon">&#9635;</span> Financial Reports</NavLink></li>
        </ul>
      </div>

      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}
