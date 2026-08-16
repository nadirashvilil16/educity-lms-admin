import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import {
  getTeacherProfile,
  updateTeacher,
  listCourses,
  listGroups,
  assignTeacherGroup,
  removeTeacherGroup,
} from "../services/admin.service";
import { GEORGIA_REGIONS } from "../constants/regions";

export default function AdminTeacherDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newGroup, setNewGroup] = useState({ courseId: "", groupId: "" });

  function load() {
    getTeacherProfile(id).then(setProfile);
    listCourses().then(setCourses);
    listGroups().then(setGroups);
  }

  useEffect(load, [id]);

  function startEditing() {
    const t = profile.teacher;
    setForm({
      firstName: t.firstName || "",
      lastName: t.lastName || "",
      email: t.email || "",
      phone: t.phone || "",
      region: t.region || "",
      birthDate: t.birthDate ? t.birthDate.slice(0, 10) : "",
      status: t.status || "active",
    });
    setEditing(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateTeacher(id, form);
      setEditing(false);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign(event) {
    event.preventDefault();
    if (!newGroup.groupId) return;
    await assignTeacherGroup(id, newGroup.groupId);
    setNewGroup({ courseId: "", groupId: "" });
    load();
  }

  async function handleUnassign(groupId) {
    await removeTeacherGroup(id, groupId);
    load();
  }

  if (!profile) {
    return (
      <AdminLayout title="ლექტორის პროფილი">
        <p className="admin-empty">იტვირთება...</p>
      </AdminLayout>
    );
  }

  const { teacher, groups: assignedGroups, courses: teacherCourses, totalHeldLectures } = profile;
  // exclude groups already assigned to this teacher (they're already listed above);
  // groups assigned to a different teacher are still selectable — assigning re-assigns them
  const assignableGroups = groups.filter(
    (g) =>
      String(g.teacherId?._id || g.teacherId || "") !== id &&
      (!newGroup.courseId || g.courseId?._id === newGroup.courseId || g.courseId === newGroup.courseId)
  );

  return (
    <AdminLayout title={`${teacher.firstName} ${teacher.lastName}`}>
      <button type="button" className="admin-link-btn" onClick={() => navigate("/teachers")} style={{ marginBottom: 16 }}>
        ← ლექტორების სია
      </button>

      <div className="admin-form">
        <h2>პირადი ინფორმაცია</h2>
        {!editing ? (
          <>
            <div className="admin-form__grid">
              <div><strong>სახელი:</strong> {teacher.firstName}</div>
              <div><strong>გვარი:</strong> {teacher.lastName}</div>
              <div><strong>ტელეფონი:</strong> {teacher.phone || "—"}</div>
              <div><strong>ელფოსტა:</strong> {teacher.email}</div>
              <div><strong>რეგიონი:</strong> {teacher.region || "—"}</div>
              <div><strong>სტატუსი:</strong> <span className={`admin-status is-${teacher.status}`}>{teacher.status}</span></div>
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

      <h2 className="admin-section-title">კურსები</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>კურსი</th></tr></thead>
          <tbody>
            {teacherCourses.map((c) => <tr key={c._id}><td>{c.name}</td></tr>)}
            {!teacherCourses.length && <tr><td className="admin-empty">კურსზე მიბმული არ არის</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 className="admin-section-title">ჯგუფები</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>ჯგუფი</th><th>კურსი</th><th>სტუდენტები</th><th>ჩატარებული ლექციები</th><th></th></tr></thead>
          <tbody>
            {assignedGroups.map((g) => (
              <tr key={g._id}>
                <td>{g.name}</td>
                <td>{g.courseName || "—"}</td>
                <td>{g.studentCount}</td>
                <td>{g.heldLectures}</td>
                <td><button type="button" className="admin-link-btn" onClick={() => handleUnassign(g._id)}>მოხსნა</button></td>
              </tr>
            ))}
            {!assignedGroups.length && (
              <tr><td colSpan={5} className="admin-empty">ჯგუფზე მიბმული არ არის</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="admin-hint">სულ ჩატარებული ლექცია: {totalHeldLectures}</p>

      <form className="admin-form" onSubmit={handleAssign}>
        <h2>ჯგუფზე მიბმა</h2>
        <div className="admin-form__grid">
          <select value={newGroup.courseId} onChange={(e) => setNewGroup({ courseId: e.target.value, groupId: "" })}>
            <option value="">-- კურსი --</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={newGroup.groupId} onChange={(e) => setNewGroup({ ...newGroup, groupId: e.target.value })}>
            <option value="">-- ჯგუფი --</option>
            {assignableGroups.map((g) => (
              <option key={g._id} value={g._id}>
                {g.name}{g.teacherId ? ` (ლექტორი: ${g.teacherId.firstName} ${g.teacherId.lastName})` : ""}
              </option>
            ))}
          </select>
        </div>
        <button type="submit">მიბმა</button>
        {!assignableGroups.length && <p className="admin-hint">ჯგუფი ვერ მოიძებნა</p>}
        {newGroup.groupId && groups.find((g) => g._id === newGroup.groupId)?.teacherId && (
          <p className="admin-hint">ეს ჯგუფი უკვე მიბმულია სხვა ლექტორზე — მიბმისას შეიცვლება.</p>
        )}
      </form>
    </AdminLayout>
  );
}
