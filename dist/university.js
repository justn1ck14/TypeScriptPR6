"use strict";
// ===============================
// Enum-и
// ===============================
var StudentStatus;
(function (StudentStatus) {
    StudentStatus["Active"] = "Active";
    StudentStatus["Academic_Leave"] = "Academic_Leave";
    StudentStatus["Graduated"] = "Graduated";
    StudentStatus["Expelled"] = "Expelled";
})(StudentStatus || (StudentStatus = {}));
var CourseType;
(function (CourseType) {
    CourseType["Mandatory"] = "Mandatory";
    CourseType["Optional"] = "Optional";
    CourseType["Special"] = "Special";
})(CourseType || (CourseType = {}));
var Semester;
(function (Semester) {
    Semester["First"] = "First";
    Semester["Second"] = "Second";
})(Semester || (Semester = {}));
var GradeValue;
(function (GradeValue) {
    GradeValue[GradeValue["Excellent"] = 5] = "Excellent";
    GradeValue[GradeValue["Good"] = 4] = "Good";
    GradeValue[GradeValue["Satisfactory"] = 3] = "Satisfactory";
    GradeValue[GradeValue["Unsatisfactory"] = 2] = "Unsatisfactory";
})(GradeValue || (GradeValue = {}));
var Faculty;
(function (Faculty) {
    Faculty["Computer_Science"] = "Computer_Science";
    Faculty["Economics"] = "Economics";
    Faculty["Law"] = "Law";
    Faculty["Engineering"] = "Engineering";
})(Faculty || (Faculty = {}));
// ===============================
// Клас UniversityManagementSystem
// ===============================
class UniversityManagementSystem {
    constructor() {
        this.students = [];
        this.courses = [];
        this.grades = [];
        this.registrations = new Map(); // studentId -> courseIds
        this.studentCounter = 1;
        this.courseCounter = 1;
    }
    // Додавання студента
    enrollStudent(student) {
        const newStudent = Object.assign({ id: this.studentCounter++ }, student);
        this.students.push(newStudent);
        return newStudent;
    }
    // Додавання курсу
    addCourse(course) {
        const newCourse = Object.assign({ id: this.courseCounter++ }, course);
        this.courses.push(newCourse);
        return newCourse;
    }
    // Реєстрація студента на курс
    registerForCourse(studentId, courseId) {
        const student = this.students.find(s => s.id === studentId);
        const course = this.courses.find(c => c.id === courseId);
        if (!student || !course)
            throw new Error("Студент або курс не знайдено");
        if (student.faculty !== course.faculty)
            throw new Error("Факультет не відповідає курсу");
        const registered = this.registrations.get(studentId) || [];
        if (registered.includes(courseId))
            throw new Error("Студент вже зареєстрований на курс");
        const enrolledCount = Array.from(this.registrations.values())
            .filter(courses => courses.includes(courseId)).length;
        if (enrolledCount >= course.maxStudents)
            throw new Error("Курс переповнений");
        registered.push(courseId);
        this.registrations.set(studentId, registered);
    }
    // Виставлення оцінки
    setGrade(studentId, courseId, grade) {
        const registered = this.registrations.get(studentId);
        if (!registered || !registered.includes(courseId)) {
            throw new Error("Студент не зареєстрований на курс");
        }
        this.grades.push({
            studentId,
            courseId,
            grade,
            date: new Date(),
            semester: Semester.First
        });
    }
    // Оновлення статусу студента
    updateStudentStatus(studentId, newStatus) {
        const student = this.students.find(s => s.id === studentId);
        if (!student)
            throw new Error("Студент не знайдений");
        if (student.status === StudentStatus.Graduated && newStatus !== StudentStatus.Graduated) {
            throw new Error("Не можна змінити статус випускника");
        }
        student.status = newStatus;
    }
    // Отримати студентів за факультетом
    getStudentsByFaculty(faculty) {
        return this.students.filter(s => s.faculty === faculty);
    }
    // Отримати оцінки студента
    getStudentGrades(studentId) {
        return this.grades.filter(g => g.studentId === studentId);
    }
    // Доступні курси
    getAvailableCourses(faculty, semester) {
        return this.courses.filter(c => c.faculty === faculty && c.semester === semester);
    }
    // Середній бал студента
    calculateAverageGrade(studentId) {
        const studentGrades = this.getStudentGrades(studentId);
        if (studentGrades.length === 0)
            return 0;
        const sum = studentGrades.reduce((acc, g) => acc + g.grade, 0);
        return sum / studentGrades.length;
    }
    // Список відмінників по факультету
    getExcellentStudents(faculty) {
        return this.students.filter(s => {
            const avg = this.calculateAverageGrade(s.id);
            return s.faculty === faculty && avg >= GradeValue.Excellent;
        });
    }
}
// ===============================
// Тестування
// ===============================
const ums = new UniversityManagementSystem();
const student1 = ums.enrollStudent({
    fullName: "Іван Іваненко",
    faculty: Faculty.Computer_Science,
    year: 1,
    status: StudentStatus.Active,
    enrollmentDate: new Date(),
    groupNumber: "CS-101"
});
const course1 = ums.addCourse({
    name: "Основи програмування",
    type: CourseType.Mandatory,
    credits: 5,
    semester: Semester.First,
    faculty: Faculty.Computer_Science,
    maxStudents: 2
});
ums.registerForCourse(student1.id, course1.id);
ums.setGrade(student1.id, course1.id, GradeValue.Excellent);
console.log("Студенти факультету CS:", ums.getStudentsByFaculty(Faculty.Computer_Science));
console.log("Оцінки студента:", ums.getStudentGrades(student1.id));
console.log("Середній бал:", ums.calculateAverageGrade(student1.id));
console.log("Відмінники CS:", ums.getExcellentStudents(Faculty.Computer_Science));
