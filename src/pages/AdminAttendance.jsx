import { useEffect, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import {
  getGroupsAttendance,
  getGroupLectures,
  getLectureDetail,
  listCourses,
  listGroups,
  listTeachers,
} from "../services/admin.service";

const todayStr = () => new Date().toISOString().slice(0, 10);
const fmtDate = (value) => new Date(value).toLocaleDateString("ka-GE");
const fmtDateTime = (value) => new Date(value).toLocaleString("ka-GE");

export default function AdminAttendance() {
  const [view, setView] = useState("groups"); // "groups" | "lectures" | "detail"

  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [filters, setFilters] = useState({ date: todayStr(), courseId: "", groupId: "", teacherId: "" });
  const [overview, setOverview] = useState([]);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [lecturesData, setLecturesData] = useState(null);

  const [selectedLecture, setSelectedLecture] = useState(null);
  const [lectureDetail, setLectureDetail] = useState(null);

  useEffect(() => {
    listCourses().then(setCourses);
    listGroups().then(setGroups);
    listTeachers().then(setTeachers);
  }, []);

  function loadOverview() {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    getGroupsAttendance(params).then(setOverview);
  }

  useEffect(loadOverview, [filters]);

  function openGroup(group) {
    setSelectedGroup(group);
    setView("lectures");
    getGroupLectures(group._id).then(setLecturesData);
  }

  function openLecture(lecture) {
    setSelectedLecture(lecture);
    setView("detail");
    getLectureDetail(selectedGroup._id, lecture._id).then(setLectureDetail);
  }

  function backToGroups() {
    setView("groups");
    setSelectedGroup(null);
    setLecturesData(null);
    loadOverview();
  }

  function backToLectures() {
    setView("lectures");
    setSelectedLecture(null);
    setLectureDetail(null);
    getGroupLectures(selectedGroup._id).then(setLecturesData);
  }

  return (
    <AdminLayout title="დასწრების კონტროლი">
      {view === "groups" && (
        <>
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

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>ჯგუფი</th><th>კურსი</th><th>ლექტორი</th><th>სტუდენტები</th><th>დაესწრო</th><th>გააცდინა</th><th></th></tr></thead>
              <tbody>
                {overview.map((g) => (
                  <tr key={g._id} onClick={() => openGroup(g)} style={{ cursor: "pointer" }}>
                    <td>{g.name}</td>
                    <td>{g.courseName || "—"}</td>
                    <td>{g.teacherName || "—"}</td>
                    <td>{g.total}</td>
                    <td>{g.hasLecture ? g.attended : "—"}</td>
                    <td>{g.hasLecture ? g.missed : "—"}</td>
                    <td><button type="button" className="admin-link-btn" onClick={(e) => { e.stopPropagation(); openGroup(g); }}>ნახვა</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!overview.length && <p className="admin-empty">ჯგუფები ვერ მოიძებნა</p>}
          </div>
        </>
      )}

      {view === "lectures" && selectedGroup && (
        <>
          <button type="button" className="admin-link-btn" onClick={backToGroups} style={{ marginBottom: 16 }}>
            ← ჯგუფების სია
          </button>
          <h2 className="admin-section-title" style={{ marginTop: 0 }}>{selectedGroup.name} — ლექციები</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>თარიღი</th><th>თემა</th><th>დაესწრო</th><th>გააცდინა</th><th>სტატუსი</th></tr></thead>
              <tbody>
                {(lecturesData?.lectures || []).map((l) => (
                  <tr key={l._id} onClick={() => openLecture(l)} style={{ cursor: "pointer" }}>
                    <td>{fmtDate(l.date)}</td>
                    <td>{l.topic || l.title || "—"}</td>
                    <td>{l.attended}</td>
                    <td>{l.missed}</td>
                    <td>
                      <span className={`admin-status ${l.isCompleted ? "is-active" : "is-pending"}`}>
                        {l.isCompleted ? "ჩატარდა" : "დაგეგმილია"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!lecturesData?.lectures?.length && <p className="admin-empty">ლექციები ვერ მოიძებნა</p>}
          </div>
        </>
      )}

      {view === "detail" && selectedGroup && selectedLecture && (
        <>
          <button type="button" className="admin-link-btn" onClick={backToLectures} style={{ marginBottom: 16 }}>
            ← {selectedGroup.name} — ლექციები
          </button>
          <h2 className="admin-section-title" style={{ marginTop: 0 }}>
            {selectedGroup.name} — {fmtDate(selectedLecture.date)}
          </h2>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>სტუდენტი</th><th>სტატუსი</th></tr></thead>
              <tbody>
                {(lectureDetail?.students || []).map((row) => (
                  <tr key={row.student._id}>
                    <td>{row.student.firstName} {row.student.lastName}</td>
                    <td>
                      {row.status ? (
                        <span className={`admin-status ${row.status === "present" ? "is-active" : "is-unlinked"}`}>
                          {row.status === "present" ? "დაესწრო" : "გააცდინა"}
                        </span>
                      ) : (
                        <span className="admin-status is-pending">არ მოინიშნა</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!lectureDetail?.students?.length && <p className="admin-empty">სტუდენტები არ არიან</p>}
          </div>

          <h2 className="admin-section-title">ამ დღეს მიცემული დავალებები</h2>
          {(lectureDetail?.assignments || []).map((a) => (
            <div className="admin-table-wrap" key={a._id} style={{ marginBottom: 16 }}>
              <div style={{ padding: "14px 16px 0" }}>
                <strong>{a.title}</strong>
                <p className="admin-hint" style={{ margin: "4px 0 0" }}>ვადა: {fmtDateTime(a.dueDate)}</p>
              </div>
              <table className="admin-table">
                <thead><tr><th>სტუდენტი</th><th>ატვირთვა</th></tr></thead>
                <tbody>
                  {a.submissions.map((s) => (
                    <tr key={s.student._id}>
                      <td>{s.student.firstName} {s.student.lastName}</td>
                      <td>
                        <span className={`admin-status ${s.submitted ? "is-active" : "is-unlinked"}`}>
                          {s.submitted ? "ატვირთა" : "არ ატვირთა"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          {!lectureDetail?.assignments?.length && <p className="admin-empty">ამ დღეს დავალება არ მიცემულა</p>}
        </>
      )}
    </AdminLayout>
  );
}
