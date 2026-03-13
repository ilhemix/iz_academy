const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Review = require("../models/Review");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const createCourse = catchAsync(async (req, res) => {
  const course = await Course.create({
    ...req.body,
    instructor: req.user._id
  });

  res.status(201).json({
    success: true,
    message: "Course created successfully.",
    data: course
  });
});

const getMyCourses = catchAsync(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: courses.length, data: courses });
});

const updateCourse = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const course = await Course.findOne({ _id: courseId, instructor: req.user._id });
  if (!course) return next(new AppError("Course not found or not owned by instructor.", 404));

  Object.assign(course, req.body);
  await course.save();

  res.status(200).json({ success: true, message: "Course updated.", data: course });
});

const deleteCourse = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const course = await Course.findOne({ _id: courseId, instructor: req.user._id });
  if (!course) return next(new AppError("Course not found or not owned by instructor.", 404));

  await Promise.all([
    Course.findByIdAndDelete(courseId),
    Enrollment.deleteMany({ course: courseId }),
    Review.deleteMany({ course: courseId })
  ]);

  res.status(200).json({ success: true, message: "Course deleted." });
});

const uploadLesson = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const { title, description, videoUrl, isPreview } = req.body;

  const course = await Course.findOne({ _id: courseId, instructor: req.user._id });
  if (!course) return next(new AppError("Course not found or not owned by instructor.", 404));

  const lesson = {
    title,
    description: description || "",
    videoUrl: videoUrl || "",
    fileUrl: req.file ? `/uploads/${req.file.filename}` : "",
    isPreview: isPreview === "true" || isPreview === true,
    order: course.lessons.length + 1
  };

  course.lessons.push(lesson);
  await course.save();

  res.status(201).json({ success: true, message: "Lesson uploaded.", data: course.lessons });
});

module.exports = {
  createCourse,
  getMyCourses,
  updateCourse,
  deleteCourse,
  uploadLesson
};

