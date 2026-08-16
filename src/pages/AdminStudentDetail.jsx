import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import {
  getStudentProfile,
  updateStudent,
  listCourses,
  listGroups,
  addStudentEnrollment,
  removeStudentEnrollment,
} from "../services/admin.service";
import { GEORGIA_REGIONS } from "../constants/regions";

function fmtDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("ka-GE");
}

export default function AdminStudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newEnrollment, setNewEnrollment] = useState({ courseId: "", groupId: "" });

  function load() {
    getStudentProfile(id).then(setProfile);
    listCourses().then(setCourses);
    listGroups().then(setGroups);
  }

  useEffect(load, [id]);

  function startEditing() {
    const s = profile.student;
    setForm({
      firstName: s.firstName || "",
      lastName: s.lastName || "",
      email: s.email || "",
      phone: s.phone || "",
      region: s.region || "",
      birthDate: s.birthDate ? s.birthDate.slice(0, 10) : "",
      status: s.status || "active",
    });
    setEditing(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateStudent(id, form);
      setEditing(false);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleAddEnrollment(event) {
    event.preventDefault();
    if (!newEnrollment.courseId || !newEnrollment.groupId) return;
    await addStudentEnrollment(id, newEnrollment);
    setNewEnrollment({ courseId: "", groupId: "" });
    load();
  }

  async function handleRemoveEnrollment(enrollmentId) {
    if (enrollmentId === "legacy") return;
    await removeStudentEnrollment(id, enrollmentId);
    load();
  }

  if (!profile) {
    return (
      <AdminLayout title="სტუდენტის პროფილი">
        <p className="admin-empty">იტვირთება...</p>
      </AdminLayout>
    );
  }

  const { student, enrollments, assignments, grades, averageGrade } = profile;
  const groupsForCourse = groups.filter(
    (g) => !newEnrollment.courseId || g.courseId?._id === newEnrollment.courseId || g.courseId === newEnrollment.courseId
  );

  return (
    <AdminLayout title={`${student.firstName} ${student.lastName}`}>
      <button type="button" className="admin-link-btn" onClick={() => navigate("/students")} style={{ marginBottom: 16 }}>
        ← სტუდენტების სია
      </button>

      <div className="admin-form">
        <h2>პირადი ინფორმაცია</h2>
        {!editing ? (
          <>
            <div className="admin-form__grid">
              <div><strong>სახელი:</strong> {student.firstName}</div>
              <div><strong>გვარი:</strong> {student.lastName}</div>
              <div><strong>ტელეფონი:</strong> {student.phone || "—"}</div>
              <div><strong>ელფოსტა:</strong> {student.email}</div>
              <div><strong>ასაკი:</strong> {student.age ?? "—"}</div>
              <div><strong>რეგიონი:</strong> {student.region || "—"}</div>
              <div><strong>სტატუსი:</strong> <span className={`admin-status is-${student.status}`}>{student.status}</span></div>
            </div>
            <button type="button" onClick={startEditing}>რედაქტირება</button>
          </>
        ) : (
          <form onSubmit={handleSave}>
            <div className="admin-form__grid">
              <input placeholder="სახელი" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
              <input placeholder="გვარი" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
              <input type="email" placeholder="ელფოსტა" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <input placeholder="ტელეფონი" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                <option value="">-- რეგიონი --</option>
                {GEORGIA_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <label style={{ display: "grid", gap: 4, fontSize: 13 }}>
                დაბადების თარიღი
                <input type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
              </label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">აქტიური</option>
                <option value="paused">შეჩერებული</option>
                <option value="dropped">გაწყვეტილი</option>
              </select>
            </div>
            <button type="submit" disabled={saving}>{saving ? "ინახება..." : "შენახვა"}</button>{" "}
            <button type="button" className="admin-link-btn" onClick={() => setEditing(false)}>გაუქმება</button>
          </form>
        )}
      </div>

      <h2 className="admin-section-title">სასწავლო ინფორმაცია</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>კურსი</th><th>ჯგუფი</th><th>დაწყების თარიღი</th><th>დასწრება</th><th>პროგრესი</th><th></th></tr>
          </thead>
          <tbody>
            {enrollments.map((e) => (
              <tr key={e._id}>
                <td>{e.courseName || "—"}</td>
                <td>{e.groupName || "—"}</td>
                <td>{fmtDate(student.startDate)}</td>
                <td>{e.attendance.attended}/{e.attendance.held} ({e.attendance.percentage}%)</td>
                <td>{e.progress.completed}/{e.progress.total} ({e.progress.percentage}%)</td>
                <td>
                  {e._id !== "legacy" && (
                    <button type="button" className="admin-link-btn" onClick={() => handleRemoveEnrollment(e._id)}>წაშლა</button>
                  )}
                </td>
              </tr>
            ))}
            {!enrollments.length && (
              <tr><td colSpan={6} className="admin-empty">კურსზე რეგისტრირებული არ არის</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <form className="admin-form" onSubmit={handleAddEnrollment} style={{ marginTop: 16 }}>
        <h2>კურსის დამატება</h2>
        <div className="admin-form__grid">
          <select value={newEnrollment.courseId} onChange={(e) => setNewEnrollment({ courseId: e.target.value, groupId: "" })}>
            <option value="">-- კურსი --</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={newEnrollment.groupId} onChange={(e) => setNewEnrollment({ ...newEnrollment, groupId: e.target.value })}>
            <option value="">-- ჯგუფი --</option>
            {groupsForCourse.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
          </select>
        </div>
        <button type="submit">დამატება</button>
      </form>

      <h2 className="admin-section-title">სტატისტიკა</h2>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-card__label">საშუალო შეფასება</span>
          <span className="admin-kpi-card__value">{averageGrade}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-card__label">დავალებები</span>
          <span className="admin-kpi-card__value">{assignments.length}</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-card__label">დამატებითი შეფასებები</span>
          <span className="admin-kpi-card__value">{grades.length}</span>
        </div>
      </div>

      <h2 className="admin-section-title">დავალებები</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>სათაური</th><th>ვადა</th><th>სტატუსი</th><th>ქულა</th></tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a._id}>
                <td>{a.title}</td>
                <td>{fmtDate(a.dueDate)}</td>
                <td>{a.submission ? <span className={`admin-status is-${a.submission.status}`}>{a.submission.status}</span> : "—"}</td>
                <td>{a.submission?.score ?? "—"}</td>
              </tr>
            ))}
            {!assignments.length && (
              <tr><td colSpan={4} className="admin-empty">დავალებები არ არის</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {!!grades.length && (
        <>
          <h2 className="admin-section-title">დამატებითი შეფასებები</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>სათაური</th><th>ქულა</th><th>თარიღი</th></tr>
              </thead>
              <tbody>
                {grades.map((g) => (
                  <tr key={g._id}>
                    <td>{g.title}</td>
                    <td>{g.score}</td>
                    <td>{fmtDate(g.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
