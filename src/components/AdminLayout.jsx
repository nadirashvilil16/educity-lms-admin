import { AdminSidebar } from "./AdminSidebar";

export function AdminLayout({ title, children }) {
  return (
    <div className="admin-app">
      <AdminSidebar />
      <main className="admin-content">
        {title && <h1 className="admin-page-title">{title}</h1>}
        {children}
      </main>
    </div>
  );
}
