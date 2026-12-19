// service to handle course-related operations

const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { isValidObjectId } = require("mongoose");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Public view of a course: lesson titles only, no videos, links, prompts or quiz answers
const toPublic = (course) => {
  const data = course.toObject();
  data.syllabus = (data.syllabus || []).map((mod) => ({
    _id: mod._id,
    title: mod.title,
    lessons: (mod.lessons || []).map(({ _id, title }) => ({ _id, title })),
  }));
  return data;
};

const getCourses = async (query, user) => {
  const {
    page = 1,
    limit = 8,
    search = "",
    sort = "",
    category,
    tags,
  } = query;

  // Validate and sanitize pagination parameters
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 8)); // Max 100 items per page

  const filter = {};

  if (search && typeof search === "string") {
    filter.$or = [
      { title: { $regex: escapeRegex(search), $options: "i" } },
      { instructorName: { $regex: escapeRegex(search), $options: "i" } },
    ];
  }

  if (category && typeof category === "string") {
    filter.category = category;
  }

  if (tags && typeof tags === "string") {
    const tagArray = tags.split(",").map(t => t.trim()).filter(t => t); // "mern,react"
    if (tagArray.length > 0) {
      filter.tags = { $in: tagArray };
    }
  }

  let sortObj = {};
  if (sort === "price_asc") sortObj.price = 1;
  if (sort === "price_desc") sortObj.price = -1;

  const skip = (pageNum - 1) * limitNum;

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum),
    Course.countDocuments(filter),
  ]);

  return {
    courses: user?.role === "admin" ? courses : courses.map(toPublic),
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
  };
};

const getCourseById = async (id, user) => {
  const course = isValidObjectId(id) ? await Course.findById(id) : null;
  if (!course) throw new Error("Course not found");

  const fullAccess =
    user?.role === "admin" ||
    (user && (await Enrollment.exists({ student: user.id, course: id })));

  return fullAccess ? course : toPublic(course);
};

module.exports = { getCourses, getCourseById };
