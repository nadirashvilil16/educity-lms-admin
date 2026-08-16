import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import { listParents, linkParent, listStudents } from "../services/admin.service";

export default function AdminParents() {
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [pendingSelection, setPendingSelection] = useState({});

  function load() {
    listParents().then(setParents);
    listStudents().then(setStudents);
  }

  useEffect(load, []);

  async function handleLink(parentId) {
    const studentId = pendingSelection[parentId];
    if (!studentId) return;
    await linkParent(parentId, studentId);
    load();
  }

  async function handleUnlink(parentId) {
    await linkParent(parentId, null);
    load();
  }

  return (
    <AdminLayout title="მშობლების მართვა">
      <p className="admin-hint">მშობელი თავად რეგისტრირდება საიტზე შვილის მითითების გარეშე — აქ დაუკავშირეთ თითოეული მშობელი შესაბამის სტუდენტს.</p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>მშობელი</th><th>ელფოსტა</th><th>დაკავშირებული სტუდენტი</th><th>მოქმედება</th></tr></thead>
          <tbody>
            {parents.map((p) => (
              <tr key={p._id}>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.email}</td>
                <td>{p.childId ? `${p.childId.firstName} ${p.childId.lastName}` : <span className="admin-status is-unlinked">არ არის დაკავშირებული</span>}</td>
                <td className="admin-table__actions">
                  <select value={pendingSelection[p._id] || ""} onChange={(e) => setPendingSelection({ ...pendingSelection, [p._id]: e.target.value })}>
                    <option value="">-- აირჩიე სტუდენტი --</option>
                    {students.map((s) => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.email})</option>)}
                  </select>
                  <button type="button" className="admin-link-btn" onClick={() => handleLink(p._id)}>დაკავშირება</button>
                  {p.childId && <button type="button" className="admin-link-btn" onClick={() => handleUnlink(p._id)}>გაწყვეტა</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!parents.length && <p className="admin-empty">მშობლები ჯერ არ არიან რეგისტრირებული</p>}
      </div>
    </AdminLayout>
  );
}
