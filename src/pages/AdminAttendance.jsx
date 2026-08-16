import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { getAttendanceOverview, listCourses, listGroups, listTeachers } from "../services/admin.service";

const formatDate = (value) => new Date(value).toLocaleDateString("ka-GE");

export default function AdminAttendance() {
  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [filters, setFilters] = useState({ date: "", courseId: "", groupId: "", teacherId: "" });

  useEffect(() => {
    listCourses().then(setCourses);
    listGroups().then(setGroups);
    listTeachers().then(setTeachers);
  }, []);

  function load() {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    getAttendanceOverview(params).then(setRecords);
  }

  useEffect(load, [filters]);

  const present = records.filter((r) => r.status === "present").length;

  return (
    <AdminLayout title="დასწრების კონტროლი">
      <div className="admin-filters">
        <input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
        <select value={filters.courseId} onChange={(e) => setFilters({ ...filters, courseId: e.target.value })}>
          <option value="">ყველა კურსი</option>
          {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={filters.groupId} onChange={(e) => setFilters({ ...filters, groupId: e.target.value })}>
          <option value="">ყველა ჯგუფი</option>
          {groups.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
        </select>
        <select value={filters.teacherId} onChange={(e) => setFilters({ ...filters, teacherId: e.target.value })}>
          <option value="">ყველა ლექტორი</option>
          {teachers.map((t) => <option key={t._id} value={t._id}>{t.firstName} {t.lastName}</option>)}
        </select>
      </div>

      <p className="admin-hint">სულ: {records.length} · დაესწრო: {present} · გააცდინა: {records.length - present}</p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>თარიღი</th><th>სტუდენტი</th><th>ჯგუფი</th><th>სტატუსი</th></tr></thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id}>
                <td>{formatDate(r.createdAt)}</td>
                <td>{r.studentId ? `${r.studentId.firstName} ${r.studentId.lastName}` : "—"}</td>
                <td>{r.groupId?.name || "—"}</td>
                <td><span className={`admin-status ${r.status === "present" ? "is-active" : "is-unlinked"}`}>{r.status === "present" ? "დაესწრო" : "გააცდინა"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!records.length && <p className="admin-empty">ჩანაწერები ვერ მოიძებნა</p>}
      </div>
    </AdminLayout>
  );
}
