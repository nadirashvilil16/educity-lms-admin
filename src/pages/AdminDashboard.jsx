import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { getDashboard, getRecentActivity } from "../services/admin.service";
import { Pagination, paginate, usePageParam } from "../components/Pagination";

function timeAgo(value) {
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "ახლახან";
  if (minutes < 60) return `${minutes} წთ წინ`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} სთ წინ`;
  return `${Math.floor(hours / 24)} დღის წინ`;
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [activity, setActivity] = useState(null);
  const [page, setPage] = usePageParam();

  useEffect(() => {
    getDashboard().then(setData);
    getRecentActivity().then(setActivity);
  }, []);

  const activityPage = paginate(activity || [], page);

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
          <div className="admin-kpi-card admin-kpi-card--warn">
            <span className="admin-kpi-card__label">პრობლემური სტუდენტები</span>
            <span className="admin-kpi-card__value">{data.problematicStudents}</span>
            <span className="admin-kpi-card__hint">დასწრება 50%-ზე დაბლა</span>
          </div>
        </div>
      )}

      <h2 className="admin-section-title">დღევანდელი აქტივობები</h2>
      <div className="admin-activity-list">
        {!activity ? <p className="admin-empty">იტვირთება...</p>
          : activity.length ? activityPage.pageItems.map((event, index) => (
            <div className="admin-activity-row" key={index}>
              <span>{event.message}</span>
              <small>{timeAgo(event.at)}</small>
            </div>
          )) : <p className="admin-empty">აქტივობა ჯერ არ არის დაფიქსირებული</p>}
      </div>
      {activity?.length ? <Pagination page={activityPage.page} totalPages={activityPage.totalPages} onChange={setPage} /> : null}
    </AdminLayout>
  );
}
