import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { listGroups, createGroup, deleteGroup, listCourses, listTeachers } from "../services/admin.service";

const EMPTY_FORM = { name: "", courseId: "", teacherId: "" };
const EMPTY_SLOT = { day: "Monday", startTime: "", endTime: "" };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AdminGroups() {
  const [groups, setGroups] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [schedule, setSchedule] = useState([{ ...EMPTY_SLOT }]);
  const [saving, setSaving] = useState(false);

  function load() {
    listGroups().then(setGroups);
    listCourses().then(setCourses);
    listTeachers().then(setTeachers);
  }

  useEffect(load, []);

  function updateSlot(index, patch) {
    setSchedule((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function addSlot() {
    setSchedule((prev) => [...prev, { ...EMPTY_SLOT }]);
  }

  function removeSlot(index) {
    setSchedule((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await createGroup({
        name: form.name,
        courseId: form.courseId,
        teacherId: form.teacherId || undefined,
        schedule: schedule.filter((s) => s.startTime && s.endTime),
      });
      setForm(EMPTY_FORM);
      setSchedule([{ ...EMPTY_SLOT }]);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await deleteGroup(id);
    load();
  }

  return (
    <AdminLayout title="ჯგუფების მართვა">
      <form className="admin-form" onSubmit={handleCreate}>
        <h2>ჯგუფის დამატება</h2>
        <div className="admin-form__grid">
          <input placeholder="ჯგუფის სახელი" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required>
            <option value="">-- კურსი --</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
            <option value="">-- ლექტორი --</option>
            {teachers.map((t) => <option key={t._id} value={t._id}>{t.firstName} {t.lastName}</option>)}
          </select>
        </div>

        <h2 style={{ fontSize: 14 }}>ლექციების განრიგი (კვირაში რამდენჯერაც საჭიროა)</h2>
        {schedule.map((slot, index) => (
          <div className="admin-form__grid" key={index}>
            <select value={slot.day} onChange={(e) => updateSlot(index, { day: e.target.value })}>
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input type="time" value={slot.startTime} onChange={(e) => updateSlot(index, { startTime: e.target.value })} />
            <input type="time" value={slot.endTime} onChange={(e) => updateSlot(index, { endTime: e.target.value })} />
            {schedule.length > 1 && (
              <button type="button" className="admin-link-btn" onClick={() => removeSlot(index)}>წაშლა</button>
            )}
          </div>
        ))}
        <button type="button" className="admin-link-btn" onClick={addSlot} style={{ marginBottom: 14 }}>
          + ლექციის დამატება
        </button>

        <div>
          <button type="submit" disabled={saving}>{saving ? "იმატება..." : "დამატება"}</button>
        </div>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>სახელი</th><th>კურსი</th><th>ლექტორი</th><th>სტუდენტები</th><th>განრიგი</th><th></th></tr></thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g._id}>
                <td>{g.name}</td>
                <td>{g.courseId?.name || "—"}</td>
                <td>{g.teacherId ? `${g.teacherId.firstName} ${g.teacherId.lastName}` : "—"}</td>
                <td>{g.studentIds?.length || 0}</td>
                <td>{g.schedule?.length ? g.schedule.map((s) => `${s.day} ${s.startTime}-${s.endTime}`).join(", ") : "—"}</td>
                <td><button type="button" className="admin-link-btn" onClick={() => handleDelete(g._id)}>წაშლა</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!groups.length && <p className="admin-empty">ჯგუფები ჯერ არ არის</p>}
      </div>
    </AdminLayout>
  );
}
