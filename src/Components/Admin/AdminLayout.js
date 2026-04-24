/**
 * AdminLayout.js
 * NOTE: This layout is legacy. The primary admin UI (AdminDashboard.js) is fully
 * self-contained with its own sidebar shell. AdminLayout + AdminNavbar are only
 * needed if standalone admin pages outside of AdminDashboard's <Routes> are used.
 * Consider consolidating all admin pages under AdminDashboard's nested routes
 * and removing this file.
 */
import React from "react";
import AdminNavbar from "./AdminNavbar";

const AdminLayout = ({ children }) => {

  return (
    <div className="ap-shell">
      <AdminNavbar />
      <div className="ap-main">
        <div className="ap-content">
          {children}
        </div>
      </div>
    </div>
  );

};

export default AdminLayout;