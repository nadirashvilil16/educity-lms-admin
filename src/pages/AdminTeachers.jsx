import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { listTeachers, createTeacher, deleteTeacher } from "../services/admin.service";
import { GEORGIA_REGIONS } from "../constants/regions";
import { Pagination, paginate, usePageParam } from "../components/Pagination";

const EMPTY_FORM = { firstName: "", lastName: "", email: "", password: "", phone: "", region: "", birthDate: "" };

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = usePageParam();

  function load() {
    listTeachers().then(setTeachers);
  }

  useEffect(load, []);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await createTeacher(form);
      setForm(EMPTY_FORM);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await deleteTeacher(id);
    load();
  }

  const { pageItems: pageTeachers, totalPages } = paginate(teachers, page);

  return (
    <AdminLayout title="ლექტორების მართვა">
      <form className="admin-form" onSubmit={handleCreate}>
        <h2>ლექტორის დამატება</h2>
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
        </div>
        <button type="submit" disabled={saving}>{saving ? "იმატება..." : "დამატება"}</button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>სახელი</th><th>ელფოსტა</th><th>ტელეფონი</th><th></th></tr></thead>
          <tbody>
            {pageTeachers.map((t) => (
              <tr key={t._id}>
                <td><Link to={`/teachers/${t._id}`}>{t.firstName} {t.lastName}</Link></td>
                <td>{t.email}</td>
                <td>{t.phone || "—"}</td>
                <td className="admin-table__actions">
                  <Link className="admin-link-btn" to={`/teachers/${t._id}`}>ნახვა</Link>
                  <button type="button" className="admin-link-btn" onClick={() => handleDelete(t._id)}>წაშლა</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!teachers.length && <p className="admin-empty">ლექტორები ჯერ არ არის</p>}
      </div>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </AdminLayout>
  );
}
