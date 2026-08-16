import { useEffect, useMemo, useState } from "react";
import { AdminLayout } from "../components/AdminLayout";
import {
  listGroups,
  createGroup,
  deleteGroup,
  listCourses,
  listTeachers,
  listStudents,
  addStudentEnrollment,
} from "../services/admin.service";
import { Pagination, paginate, usePageParam } from "../components/Pagination";

const EMPTY_FORM = { name: "", courseId: "", teacherId: "" };
const EMPTY_SLOT = { day: "Monday", startTime: "", endTime: "" };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function slotsOverlap(a, b) {
  return a.day === b.day && a.startTime < b.endTime && b.startTime < a.endTime;
}

export default function AdminGroups() {
  const [groups, setGroups] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [schedule, setSchedule] = useState([{ ...EMPTY_SLOT }]);
  const [saving, setSaving] = useState(false);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [page, setPage] = usePageParam();

  function load() {
    listGroups().then(setGroups);
    listCourses().then(setCourses);
    listTeachers().then(setTeachers);
    listStudents().then(setStudents);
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

  const validSlots = schedule.filter((s) => s.startTime && s.endTime);
  const groupsById = useMemo(() => new Map(groups.map((g) => [g._id, g])), [groups]);

  // every student, annotated with why they can't be added: either already enrolled in
  // another group of this same course, or busy at an overlapping lecture time — either
  // way they stay visible but unselectable, with the reason shown
  const studentsWithAvailability = useMemo(() => {
    return students.map((student) => {
      let conflict = null;

      const alreadyInCourse = form.courseId && (student.enrollments || []).some((e) => e.courseId === form.courseId);
      if (alreadyInCourse) {
        const courseName = courses.find((c) => c._id === form.courseId)?.name || "ამ კურსზე";
        conflict = { message: `უკვე რეგისტრირებულია: ${courseName}` };
      }

      if (!conflict) {
        for (const e of student.enrollments || []) {
          const enrolledGroup = groupsById.get(e.groupId);
          if (!enrolledGroup?.schedule?.length) continue;
          for (const slot of enrolledGroup.schedule) {
            if (validSlots.some((newSlot) => slotsOverlap(slot, newSlot))) {
              conflict = { message: `დაკავებულია: ${enrolledGroup.name} (${slot.day} ${slot.startTime}-${slot.endTime})` };
              break;
            }
          }
          if (conflict) break;
        }
      }

      return { ...student, conflict };
    });
  }, [students, groupsById, validSlots, form.courseId, courses]);

  const filteredStudents = studentsWithAvailability.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return `${s.firstName} ${s.lastName}`.toLowerCase().includes(q);
  });

  // same idea for teachers: flag ones who already have a lecture at an overlapping time
  const teachersWithAvailability = useMemo(() => {
    return teachers.map((teacher) => {
      let conflict = null;
      const teacherGroups = groups.filter((g) => String(g.teacherId?._id || g.teacherId || "") === teacher._id);
      for (const g of teacherGroups) {
        if (!g.schedule?.length) continue;
        for (const slot of g.schedule) {
          if (validSlots.some((newSlot) => slotsOverlap(slot, newSlot))) {
            conflict = { groupName: g.name, day: slot.day, time: `${slot.startTime}-${slot.endTime}` };
            break;
          }
        }
        if (conflict) break;
      }
      return { ...teacher, conflict };
    });
  }, [teachers, groups, validSlots]);

  // if the schedule changes after a teacher was picked and that now conflicts, clear the pick
  useEffect(() => {
    if (!form.teacherId) return;
    const picked = teachersWithAvailability.find((t) => t._id === form.teacherId);
    if (picked?.conflict) setForm((f) => ({ ...f, teacherId: "" }));
  }, [teachersWithAvailability]);

  function toggleStudent(id) {
    setSelectedStudentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function openPicker() {
    setStudentSearch("");
    setPickerOpen(true);
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const group = await createGroup({
        name: form.name,
        courseId: form.courseId,
        teacherId: form.teacherId || undefined,
        schedule: validSlots,
      });
      if (selectedStudentIds.length) {
        await Promise.all(
          selectedStudentIds.map((studentId) =>
            addStudentEnrollment(studentId, { courseId: form.courseId, groupId: group._id })
          )
        );
      }
      setForm(EMPTY_FORM);
      setSchedule([{ ...EMPTY_SLOT }]);
      setSelectedStudentIds([]);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await deleteGroup(id);
    load();
  }

  const { pageItems: pageGroups, totalPages } = paginate(groups, page);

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
            {teachersWithAvailability.map((t) => (
              <option key={t._id} value={t._id} disabled={!!t.conflict}>
                {t.firstName} {t.lastName}
                {t.conflict ? ` — დაკავებულია (${t.conflict.groupName}, ${t.conflict.day} ${t.conflict.time})` : ""}
              </option>
            ))}
          </select>
        </div>
        {!validSlots.length && <p className="admin-hint">ლექტორის თავისუფლობის სანახავად ჯერ მიუთითეთ განრიგი</p>}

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

        <h2 style={{ fontSize: 14 }}>სტუდენტები</h2>
        <div style={{ marginBottom: 14 }}>
          <button type="button" className="admin-link-btn" onClick={openPicker} disabled={!validSlots.length}>
            სტუდენტების დამატება{selectedStudentIds.length ? ` (${selectedStudentIds.length})` : ""}
          </button>
          {!validSlots.length && <p className="admin-hint" style={{ margin: "6px 0 0" }}>ჯერ მიუთითეთ განრიგი</p>}
        </div>

        <div>
          <button type="submit" disabled={saving}>{saving ? "იმატება..." : "დამატება"}</button>
        </div>
      </form>

      {pickerOpen && (
        <div className="admin-modal-overlay" onClick={() => setPickerOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>სტუდენტების არჩევა</h2>
              <p className="admin-modal__note">მონიშვნა შესაძლებელია მხოლოდ იმ სტუდენტებისთვის, ვინც ამ განრიგის საათებში თავისუფალია — დაკავებულები ნაჩვენებია მიზეზთან ერთად</p>
            </div>
            <input
              className="admin-modal__search"
              placeholder="ძებნა სახელით ან გვარით..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
            />
            <div className="admin-modal__list">
              {filteredStudents.map((s) => (
                <label className={`admin-modal__row${s.conflict ? " is-disabled" : ""}`} key={s._id}>
                  <input
                    type="checkbox"
                    disabled={!!s.conflict}
                    checked={selectedStudentIds.includes(s._id)}
                    onChange={() => toggleStudent(s._id)}
                  />
                  <span>
                    {s.firstName} {s.lastName}
                    {s.conflict && <small>{s.conflict.message}</small>}
                  </span>
                </label>
              ))}
              {!filteredStudents.length && <p className="admin-empty">სტუდენტი ვერ მოიძებნა</p>}
            </div>
            <div className="admin-modal__footer">
              <span className="admin-hint" style={{ margin: 0 }}>არჩეულია: {selectedStudentIds.length}</span>
              <button type="button" onClick={() => setPickerOpen(false)}>დახურვა</button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>სახელი</th><th>კურსი</th><th>ლექტორი</th><th>სტუდენტები</th><th>განრიგი</th><th></th></tr></thead>
          <tbody>
            {pageGroups.map((g) => (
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
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </AdminLayout>
  );
}
