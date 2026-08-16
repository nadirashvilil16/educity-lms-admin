import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import {
  getGroupsAttendance,
  getGroupLectures,
  getLectureDetail,
  listCourses,
  listGroups,
  listTeachers,
} from "../services/admin.service";
import { Pagination, paginate, usePageParam } from "../components/Pagination";

const todayStr = () => new Date().toISOString().slice(0, 10);
const fmtDate = (value) => new Date(value).toLocaleDateString("ka-GE");
const fmtDateTime = (value) => new Date(value).toLocaleString("ka-GE");

export default function AdminAttendance() {
  const { groupId, lectureId } = useParams();
  const navigate = useNavigate();
  const view = lectureId ? "detail" : groupId ? "lectures" : "groups";

  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [filters, setFilters] = useState({ date: todayStr(), courseId: "", groupId: "", teacherId: "" });
  const [overview, setOverview] = useState([]);

  const [lecturesData, setLecturesData] = useState(null);
  const [lectureDetail, setLectureDetail] = useState(null);

  const [page, setPage] = usePageParam("page");
  const [lecturesPage, setLecturesPage] = usePageParam("lecturesPage");
  const [studentsPage, setStudentsPage] = usePageParam("studentsPage");
  const [assignmentsPage, setAssignmentsPage] = usePageParam("assignmentsPage");

  useEffect(() => {
    listCourses().then(setCourses);
    listGroups().then(setGroups);
    listTeachers().then(setTeachers);
  }, []);

  useEffect(() => {
    if (view !== "groups") return;
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    getGroupsAttendance(params).then(setOverview);
  }, [view, filters]);

  useEffect(() => {
    if (!groupId) return;
    getGroupLectures(groupId).then(setLecturesData);
  }, [groupId]);

  useEffect(() => {
    if (!groupId || !lectureId) return;
    getLectureDetail(groupId, lectureId).then(setLectureDetail);
  }, [groupId, lectureId]);

  const groupName = lecturesData?.group?.name || groups.find((g) => g._id === groupId)?.name || "";

  const { pageItems: pageOverview, totalPages: overviewTotalPages } = paginate(overview, page);
  const { pageItems: pageLectures, totalPages: lecturesTotalPages } = paginate(lecturesData?.lectures || [], lecturesPage);
  const { pageItems: pageStudents, totalPages: studentsTotalPages } = paginate(lectureDetail?.students || [], studentsPage);
  const { pageItems: pageAssignments, totalPages: assignmentsTotalPages } = paginate(lectureDetail?.assignments || [], assignmentsPage);

  return (
    <AdminLayout title="დასწრების კონტროლი">
      {view === "groups" && (
        <>
          <p className="admin-hint">თითოეული ჯგუფისთვის ნაჩვენებია მისი ბოლო ლექცია არჩეულ თარიღამდე (ან მასზე)</p>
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
              <thead>
                <tr>
                  <th>ჯგუფი</th><th>კურსი</th><th>ლექტორი</th><th>სტუდენტები</th><th>ბოლო ლექცია</th>
                  <th>ბოლო ლექციას დაესწრო</th><th>ბოლო ლექცია გააცდინა</th><th></th>
                </tr>
              </thead>
              <tbody>
                {pageOverview.map((g) => (
                  <tr key={g._id} onClick={() => navigate(`/attendance/groups/${g._id}`)} style={{ cursor: "pointer" }}>
                    <td>{g.name}</td>
                    <td>{g.courseName || "—"}</td>
                    <td>{g.teacherName || "—"}</td>
                    <td>{g.total}</td>
                    <td>{g.hasLecture ? fmtDate(g.lastLectureDate) : "—"}</td>
                    <td>{g.hasLecture ? g.attended : "—"}</td>
                    <td>{g.hasLecture ? g.missed : "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-link-btn"
                        onClick={(e) => { e.stopPropagation(); navigate(`/attendance/groups/${g._id}`); }}
                      >
                        ნახვა
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!overview.length && <p className="admin-empty">ჯგუფები ვერ მოიძებნა</p>}
          </div>
          <Pagination page={page} totalPages={overviewTotalPages} onChange={setPage} />
        </>
      )}

      {view === "lectures" && (
        <>
          <button type="button" className="admin-link-btn" onClick={() => navigate("/attendance")} style={{ marginBottom: 16 }}>
            ← ჯგუფების სია
          </button>
          <h2 className="admin-section-title" style={{ marginTop: 0 }}>{groupName} — ლექციები</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>თარიღი</th><th>თემა</th><th>დაესწრო</th><th>გააცდინა</th><th>სტატუსი</th></tr></thead>
              <tbody>
                {pageLectures.map((l) => (
                  <tr key={l._id} onClick={() => navigate(`/attendance/groups/${groupId}/lectures/${l._id}`)} style={{ cursor: "pointer" }}>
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
          <Pagination page={lecturesPage} totalPages={lecturesTotalPages} onChange={setLecturesPage} />
        </>
      )}

      {view === "detail" && (
        <>
          <button
            type="button"
            className="admin-link-btn"
            onClick={() => navigate(`/attendance/groups/${groupId}`)}
            style={{ marginBottom: 16 }}
          >
            ← {groupName} — ლექციები
          </button>
          <h2 className="admin-section-title" style={{ marginTop: 0 }}>
            {groupName}{lectureDetail?.lecture && ` — ${fmtDate(lectureDetail.lecture.date)}`}
          </h2>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>სტუდენტი</th><th>სტატუსი</th></tr></thead>
              <tbody>
                {pageStudents.map((row) => (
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
          <Pagination page={studentsPage} totalPages={studentsTotalPages} onChange={setStudentsPage} />

          <h2 className="admin-section-title">ამ დღეს მიცემული დავალებები</h2>
          {pageAssignments.map((a) => (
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
          <Pagination page={assignmentsPage} totalPages={assignmentsTotalPages} onChange={setAssignmentsPage} />
        </>
      )}
    </AdminLayout>
  );
}
