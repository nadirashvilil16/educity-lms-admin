import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { listStudents, createStudent, deleteStudent, listCourses, listGroups } from "../services/admin.service";
import { GEORGIA_REGIONS } from "../constants/regions";
import { Pagination, paginate, usePageParam } from "../components/Pagination";

const EMPTY_FORM = { firstName: "", lastName: "", email: "", password: "", phone: "", region: "", birthDate: "" };
const EMPTY_ENROLLMENT = { courseId: "", groupId: "" };

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const hadBirthday = now.getMonth() > dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());
  if (!hadBirthday) age -= 1;
  return age;
}

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [enrollments, setEnrollments] = useState([{ ...EMPTY_ENROLLMENT }]);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = usePageParam();

  function load() {
    listStudents().then(setStudents);
    listCourses().then(setCourses);
    listGroups().then(setGroups);
  }

  useEffect(load, []);

  function updateEnrollment(index, patch) {
    setEnrollments((prev) => prev.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  }

  function addEnrollmentRow() {
    setEnrollments((prev) => [...prev, { ...EMPTY_ENROLLMENT }]);
  }

  function removeEnrollmentRow(index) {
    setEnrollments((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const cleanEnrollments = enrollments.filter((e) => e.courseId && e.groupId);
      await createStudent({ ...form, enrollments: cleanEnrollments });
      setForm(EMPTY_FORM);
      setEnrollments([{ ...EMPTY_ENROLLMENT }]);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await deleteStudent(id);
    load();
  }

  function groupsForCourse(courseId) {
    return groups.filter((g) => !courseId || g.courseId?._id === courseId || g.courseId === courseId);
  }

  const { pageItems: pageStudents, totalPages } = paginate(students, page);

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
          <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
            <option value="">-- რეგიონი --</option>
            {GEORGIA_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <label style={{ display: "grid", gap: 4, fontSize: 13 }}>
            დაბადების თარიღი
            <input type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
          </label>
          {form.birthDate && <span className="admin-hint" style={{ alignSelf: "center", margin: 0 }}>ასაკი: {calculateAge(form.birthDate)}</span>}
        </div>

        <h2 style={{ fontSize: 14 }}>კურსები (არასავალდებულო)</h2>
        {enrollments.map((enrollment, index) => (
          <div className="admin-form__grid" key={index}>
            <select
              value={enrollment.courseId}
              onChange={(e) => updateEnrollment(index, { courseId: e.target.value, groupId: "" })}
            >
              <option value="">-- კურსი --</option>
              {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select
              value={enrollment.groupId}
              onChange={(e) => updateEnrollment(index, { groupId: e.target.value })}
            >
              <option value="">-- ჯგუფი --</option>
              {groupsForCourse(enrollment.courseId).map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
            </select>
            {enrollments.length > 1 && (
              <button type="button" className="admin-link-btn" onClick={() => removeEnrollmentRow(index)}>წაშლა</button>
            )}
          </div>
        ))}
        <button type="button" className="admin-link-btn" onClick={addEnrollmentRow} style={{ marginBottom: 14 }}>
          + კურსის დამატება
        </button>

        <div>
          <button type="submit" disabled={saving}>{saving ? "იმატება..." : "დამატება"}</button>
        </div>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>სახელი</th><th>ელფოსტა</th><th>კურსები</th><th>სტატუსი</th><th></th></tr>
          </thead>
          <tbody>
            {pageStudents.map((s) => (
              <tr key={s._id}>
                <td><Link to={`/students/${s._id}`}>{s.firstName} {s.lastName}</Link></td>
                <td>{s.email}</td>
                <td>
                  {s.enrollments?.length
                    ? s.enrollments.map((e) => e.courseName).filter(Boolean).join(", ")
                    : "—"}
                </td>
                <td><span className={`admin-status is-${s.status}`}>{s.status}</span></td>
                <td className="admin-table__actions">
                  <Link className="admin-link-btn" to={`/students/${s._id}`}>ნახვა</Link>
                  <button type="button" className="admin-link-btn" onClick={() => handleDelete(s._id)}>წაშლა</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!students.length && <p className="admin-empty">სტუდენტები ჯერ არ არის</p>}
      </div>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </AdminLayout>
  );
}
