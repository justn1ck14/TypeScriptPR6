// ===============================
// Enum-и
// ===============================
enum StudentStatus {
  Active = "Active",
  Academic_Leave = "Academic_Leave",
  Graduated = "Graduated",
  Expelled = "Expelled"
}

enum CourseType {
  Mandatory = "Mandatory",
  Optional = "Optional",
  Special = "Special"
}

enum Semester {
  First = "First",
  Second = "Second"
}

enum GradeValue {
  Excellent = 5,
  Good = 4,
  Satisfactory = 3,
  Unsatisfactory = 2
}

enum Faculty {
  Computer_Science = "Computer_Science",
  Economics = "Economics",
  Law = "Law",
  Engineering = "Engineering"
}

// ===============================
// Інтерфейси
// ===============================
interface Student {
  id: number;
  fullName: string;
  faculty: Faculty;
  year: number;
  status: StudentStatus;
  enrollmentDate: Date;
  groupNumber: string;
}

interface Course {
  id: number;
  name: string;
  type: CourseType;
  credits: number;
  semester: Semester;
  faculty: Faculty;
  maxStudents: number;
}

interface Grade {
  studentId: number;
  courseId: number;
  grade: GradeValue;
  date: Date;
  semester: Semester;
}

// ===============================
// Клас UniversityManagementSystem
// ===============================
class UniversityManagementSystem {
  private students: Student[] = [];
  private courses: Course[] = [];
  private grades: Grade[] = [];
  private registrations: Map<number, number[]> = new Map(); // studentId -> courseIds

  private studentCounter = 1;
  private courseCounter = 1;

  // Додавання студента
  enrollStudent(student: Omit<Student, "id">): Student {
    const newStudent: Student = { id: this.studentCounter++, ...student };
    this.students.push(newStudent);
    return newStudent;
  }

  // Додавання курсу
  addCourse(course: Omit<Course, "id">): Course {
    const newCourse: Course = { id: this.courseCounter++, ...course };
    this.courses.push(newCourse);
    return newCourse;
  }

  // Реєстрація студента на курс
  registerForCourse(studentId: number, courseId: number): void {
    const student = this.students.find(s => s.id === studentId);
    const course = this.courses.find(c => c.id === courseId);

    if (!student || !course) throw new Error("Студент або курс не знайдено");
    if (student.faculty !== course.faculty) throw new Error("Факультет не відповідає курсу");

    const registered = this.registrations.get(studentId) || [];
    if (registered.includes(courseId)) throw new Error("Студент вже зареєстрований на курс");

    const enrolledCount = Array.from(this.registrations.values())
      .filter(courses => courses.includes(courseId)).length;
    if (enrolledCount >= course.maxStudents) throw new Error("Курс переповнений");

    registered.push(courseId);
    this.registrations.set(studentId, registered);
  }

  // Виставлення оцінки
  setGrade(studentId: number, courseId: number, grade: GradeValue): void {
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
  updateStudentStatus(studentId: number, newStatus: StudentStatus): void {
    const student = this.students.find(s => s.id === studentId);
    if (!student) throw new Error("Студент не знайдений");

    if (student.status === StudentStatus.Graduated && newStatus !== StudentStatus.Graduated) {
      throw new Error("Не можна змінити статус випускника");
    }
    student.status = newStatus;
  }

  // Отримати студентів за факультетом
  getStudentsByFaculty(faculty: Faculty): Student[] {
    return this.students.filter(s => s.faculty === faculty);
  }

  // Отримати оцінки студента
  getStudentGrades(studentId: number): Grade[] {
    return this.grades.filter(g => g.studentId === studentId);
  }

  // Доступні курси
  getAvailableCourses(faculty: Faculty, semester: Semester): Course[] {
    return this.courses.filter(c => c.faculty === faculty && c.semester === semester);
  }

  // Середній бал студента
  calculateAverageGrade(studentId: number): number {
    const studentGrades = this.getStudentGrades(studentId);
    if (studentGrades.length === 0) return 0;
    const sum = studentGrades.reduce((acc, g) => acc + g.grade, 0);
    return sum / studentGrades.length;
  }

  // Список відмінників по факультету
  getExcellentStudents(faculty: Faculty): Student[] {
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