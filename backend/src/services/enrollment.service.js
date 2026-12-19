const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

const enrollCourse = async (studentId, courseId, batchId = null) => {
  const course = await Course.findById(courseId);
  if (!course) throw new Error("Course not found");

  // Check if already enrolled
  let enrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
  });

  if (enrollment) {
    throw new Error("Already enrolled in this course");
  }

  if (batchId && !course.batches.id(batchId)) {
    throw new Error("Selected batch does not belong to this course");
  }

  // Create new enrollment
  enrollment = await Enrollment.create({
    student: studentId,
    course: courseId,
    batchId,
    progress: { completedLessons: [], percent: 0 },
  });

  return enrollment;
};

const getMyEnrollments = async (studentId) => {
  const enrollments = await Enrollment.find({ student: studentId })
    .populate("course", "title instructorName price category tags")
    .sort({ createdAt: -1 });
  // hide records whose course no longer exists
  return enrollments.filter((e) => e.course);
};

const completeLesson = async (studentId, enrollId, lessonId) => {
  // only the owner of the enrollment can change its progress
  const enrollment = await Enrollment.findOne({ _id: enrollId, student: studentId });
  if (!enrollment) throw new Error("Enrollment not found");

  const course = await Course.findById(enrollment.course);
  if (!course) throw new Error("Course not found");

  const lessonIds = course.syllabus.flatMap((mod) => mod.lessons.map((l) => String(l._id)));
  if (!lessonIds.includes(String(lessonId))) {
    throw new Error("Lesson does not belong to this course");
  }

  // keep only lessons that still exist, without duplicates
  const completed = new Set(
    enrollment.progress.completedLessons.map(String).filter((id) => lessonIds.includes(id))
  );
  completed.add(String(lessonId));

  enrollment.progress.completedLessons = [...completed];
  enrollment.progress.percent = Math.round((completed.size / lessonIds.length) * 100);

  await enrollment.save();
  return enrollment;
};

module.exports = { enrollCourse, getMyEnrollments, completeLesson };
