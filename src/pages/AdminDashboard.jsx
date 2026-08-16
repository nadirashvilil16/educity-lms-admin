import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { getDashboard } from "../services/admin.service";

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboard().then(setData);
  }, []);

  return (
    <AdminLayout title="მთავარი">
      {!data ? <p className="admin-empty">იტვირთება...</p> : (
        <div className="admin-kpi-grid">
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">აქტიური სტუდენტები</span>
            <span className="admin-kpi-card__value">{data.activeStudents}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">აქტიური კურსები</span>
            <span className="admin-kpi-card__value">{data.activeCourses}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">აქტიური ჯგუფები</span>
            <span className="admin-kpi-card__value">{data.activeGroups}</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-card__label">დღევანდელი დასწრება</span>
            <span className="admin-kpi-card__value">{data.todayAttendancePct}%</span>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
