/**
 * AdminNavbar.js
 * NOTE: This component is legacy. The primary admin UI (AdminDashboard.js) has its
 * own self-contained sidebar. This file is kept only for any standalone admin pages
 * that still use AdminLayout. If no such pages exist, this file can be removed.
 */
import React from "react";
import { Link } from "react-router-dom";
import AdminAuthService from "../../Services/AdminAuthService";

const AdminNavbar = () => {

  const logout = () => {
    AdminAuthService.logout();
    window.location = "/admin/login";
  };

  return (
    <div className="ap-sidebar">

      <div className="ap-sidebar-logo">
        <div className="ap-logo-text">Prop<span>Vista</span></div>
      </div>

      <nav className="ap-nav">

        <Link className="ap-nav-link" to="/admin/dashboard">
          📊 Dashboard
        </Link>

        <Link className="ap-nav-link" to="/admin/dashboard/enquiries">
          📋 Enquiries
        </Link>

        <Link className="ap-nav-link" to="/admin/dashboard/company-phones">
          📞 Company Phones
        </Link>

        <Link className="ap-nav-link" to="/admin/dashboard/create-admin">
          🛡️ Create Admin
        </Link>

      </nav>

      <div className="ap-sidebar-footer">
        <button className="ap-logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

    </div>
  );

};

export default AdminNavbar;