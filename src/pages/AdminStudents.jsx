import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { listStudents, createStudent, deleteStudent, listCourses, listGroups } from "../services/admin.service";

const EMPTY_FORM = { firstName: "", lastName: "", email: "", password: "", phone: "", age: "", courseId: "", groupId: "" };

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function load() {
    listStudents().then(setStudents);
    listCourses().then(setCourses);
    listGroups().then(setGroups);
  }

  useEffect(load, []);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await createStudent(form);
      setForm(EMPTY_FORM);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await deleteStudent(id);
    load();
  }

  const groupsForCourse = groups.filter((g) => !form.courseId || g.courseId?._id === form.courseId || g.courseId === form.courseId);

  return (
    <AdminLayout title="სტუდენტების მართვა">
      <form className="admin-form" onSubmit={handleCreate}>
        <h2>სტუდენტის დამატება</h2>
        <div className="admin-form__grid">
          <input placeholder="სახელი" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
          <input placeholder="გვარი" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          <input type="email" placeholder="ელფოსტა" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input type="password" placeholder="პაროლი" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <input placeholder="ტელეფონი" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input type="number" placeholder="ასაკი" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value, groupId: "" })}>
            <option value="">-- კურსი --</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={form.groupId} onChange={(e) => setForm({ ...form, groupId: e.target.value })}>
            <option value="">-- ჯგუფი --</option>
            {groupsForCourse.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
          </select>
        </div>
        <button type="submit" disabled={saving}>{saving ? "იმატება..." : "დამატება"}</button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>სახელი</th><th>ელფოსტა</th><th>კურსი</th><th>ჯგუფი</th><th>სტატუსი</th><th></th></tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td>{s.firstName} {s.lastName}</td>
                <td>{s.email}</td>
                <td>{courses.find((c) => c._id === s.courseId)?.name || "—"}</td>
                <td>{groups.find((g) => g._id === s.groupId)?.name || "—"}</td>
                <td><span className={`admin-status is-${s.status}`}>{s.status}</span></td>
                <td><button type="button" className="admin-link-btn" onClick={() => handleDelete(s._id)}>წაშლა</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!students.length && <p className="admin-empty">სტუდენტები ჯერ არ არის</p>}
      </div>
    </AdminLayout>
  );
}
