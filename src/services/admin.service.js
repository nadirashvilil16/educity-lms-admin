import api from "./api";

export const getDashboard = () => api.get("/admin/dashboard").then((r) => r.data);
export const getRecentActivity = () => api.get("/admin/activity").then((r) => r.data);
export const getGroupsAttendance = (params) => api.get("/admin/attendance/groups", { params }).then((r) => r.data);
export const getGroupLectures = (groupId) => api.get(`/admin/attendance/groups/${groupId}/lectures`).then((r) => r.data);
export const getLectureDetail = (groupId, lectureId) =>
  api.get(`/admin/attendance/groups/${groupId}/lectures/${lectureId}`).then((r) => r.data);

export const listStudents = () => api.get("/admin/students").then((r) => r.data);
export const createStudent = (body) => api.post("/admin/students", body).then((r) => r.data);
export const updateStudent = (id, body) => api.put(`/admin/students/${id}`, body).then((r) => r.data);
export const deleteStudent = (id) => api.delete(`/admin/students/${id}`).then((r) => r.data);
export const getStudentProfile = (id) => api.get(`/admin/students/${id}`).then((r) => r.data);
export const addStudentEnrollment = (id, body) => api.post(`/admin/students/${id}/enrollments`, body).then((r) => r.data);
export const removeStudentEnrollment = (id, enrollmentId) =>
  api.delete(`/admin/students/${id}/enrollments/${enrollmentId}`).then((r) => r.data);

export const listParents = () => api.get("/admin/parents").then((r) => r.data);
export const linkParent = (id, studentId) => api.put(`/admin/parents/${id}/link`, { studentId }).then((r) => r.data);

export const listTeachers = () => api.get("/admin/teachers").then((r) => r.data);
export const createTeacher = (body) => api.post("/admin/teachers", body).then((r) => r.data);
export const updateTeacher = (id, body) => api.put(`/admin/teachers/${id}`, body).then((r) => r.data);
export const deleteTeacher = (id) => api.delete(`/admin/teachers/${id}`).then((r) => r.data);
export const getTeacherProfile = (id) => api.get(`/admin/teachers/${id}`).then((r) => r.data);
export const assignTeacherGroup = (id, groupId) => api.post(`/admin/teachers/${id}/groups`, { groupId }).then((r) => r.data);
export const removeTeacherGroup = (id, groupId) => api.delete(`/admin/teachers/${id}/groups/${groupId}`).then((r) => r.data);

export const listCourses = () => api.get("/admin/courses").then((r) => r.data);
export const createCourse = (body) => api.post("/admin/courses", body).then((r) => r.data);
export const updateCourse = (id, body) => api.put(`/admin/courses/${id}`, body).then((r) => r.data);
export const deleteCourse = (id) => api.delete(`/admin/courses/${id}`).then((r) => r.data);

export const listGroups = () => api.get("/admin/groups").then((r) => r.data);
export const createGroup = (body) => api.post("/admin/groups", body).then((r) => r.data);
export const updateGroup = (id, body) => api.put(`/admin/groups/${id}`, body).then((r) => r.data);
export const deleteGroup = (id) => api.delete(`/admin/groups/${id}`).then((r) => r.data);
