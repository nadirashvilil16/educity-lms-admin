import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { listCourses, createCourse, deleteCourse, listTeachers } from "../services/admin.service";

const EMPTY_FORM = { name: "", description: "", durationWeeks: "", totalLectures: "", teacherId: "" };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function load() {
    listCourses().then(setCourses);
    listTeachers().then(setTeachers);
  }

  useEffect(load, []);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await createCourse({ ...form, durationWeeks: Number(form.durationWeeks) || undefined, totalLectures: Number(form.totalLectures) || 0 });
      setForm(EMPTY_FORM);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await deleteCourse(id);
    load();
  }

  return (
    <AdminLayout title="კურსების მართვა">
      <form className="admin-form" onSubmit={handleCreate}>
        <h2>კურსის დამატება</h2>
        <div className="admin-form__grid">
          <input placeholder="კურსის სახელი" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="აღწერა" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input type="number" placeholder="ხანგრძლივობა (კვირა)" value={form.durationWeeks} onChange={(e) => setForm({ ...form, durationWeeks: e.target.value })} />
          <input type="number" placeholder="ლექციების რაოდენობა" value={form.totalLectures} onChange={(e) => setForm({ ...form, totalLectures: e.target.value })} required />
          <select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
            <option value="">-- ლექტორი --</option>
            {teachers.map((t) => <option key={t._id} value={t._id}>{t.firstName} {t.lastName}</option>)}
          </select>
        </div>
        <button type="submit" disabled={saving}>{saving ? "იმატება..." : "დამატება"}</button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>სახელი</th><th>ხანგრძლივობა</th><th>ლექციები</th><th>ლექტორი</th><th></th></tr></thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.durationWeeks ? `${c.durationWeeks} კვირა` : "—"}</td>
                <td>{c.totalLectures}</td>
                <td>{c.teacherId ? `${c.teacherId.firstName} ${c.teacherId.lastName}` : "—"}</td>
                <td><button type="button" className="admin-link-btn" onClick={() => handleDelete(c._id)}>წაშლა</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!courses.length && <p className="admin-empty">კურსები ჯერ არ არის</p>}
      </div>
    </AdminLayout>
  );
}
