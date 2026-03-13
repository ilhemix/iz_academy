const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Review = require("../models/Review");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const enrollCourse = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (!course || !course.isPublished) return next(new AppError("Course not available.", 404));

  const existing = await Enrollment.findOne({ student: req.user._id, course: courseId });
  if (existing) return next(new AppError("Already enrolled in this course.", 409));

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: courseId
  });

  res.status(201).json({
    success: true,
    message: "Enrollment successful.",
    data: enrollment
  });
});

const myEnrollments = catchAsync(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({
      path: "course",
      select: "title description category level durationHours thumbnailUrl instructor",
      populate: { path: "instructor", select: "name" }
    })
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: enrollments.length, data: enrollments });
});

const updateProgress = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const { completedLessons = [] } = req.body;

  const enrollment = await Enrollment.findOne({ student: req.user._id, course: courseId }).populate("course");
  if (!enrollment) return next(new AppError("Enrollment not found.", 404));

  const totalLessons = enrollment.course.lessons.length || 1;
  const progress = Math.min(100, Math.round((completedLessons.length / totalLessons) * 100));

  enrollment.completedLessons = completedLessons;
  enrollment.progress = progress;
  enrollment.status = progress === 100 ? "completed" : "enrolled";
  enrollment.completedAt = progress === 100 ? new Date() : null;
  await enrollment.save();

  res.status(200).json({ success: true, message: "Progress updated.", data: enrollment });
});

const leaveReview = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const { rating, comment } = req.body;

  const enrollment = await Enrollment.findOne({ student: req.user._id, course: courseId });
  if (!enrollment) return next(new AppError("You must enroll before reviewing.", 403));

  const review = await Review.findOneAndUpdate(
    { student: req.user._id, course: courseId },
    { rating, comment: comment || "" },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  res.status(200).json({ success: true, message: "Review saved.", data: review });
});

module.exports = {
  enrollCourse,
  myEnrollments,
  updateProgress,
  leaveReview
};

