const Course = require("../models/Course");
const Review = require("../models/Review");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const listCourses = catchAsync(async (req, res) => {
  const { search, category, level, instructor } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Math.min(50, Number(req.query.limit || 12));
  const skip = (page - 1) * limit;

  const filter = { isPublished: true };
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }
  if (category) filter.category = category;
  if (level) filter.level = level;
  if (instructor) filter.instructor = instructor;

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate("instructor", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Course.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: courses,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

const getCourseById = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId).populate("instructor", "name email");
  if (!course || !course.isPublished) return next(new AppError("Course not found.", 404));

  res.status(200).json({ success: true, data: course });
});

const getCourseReviews = catchAsync(async (req, res) => {
  const { courseId } = req.params;
  const reviews = await Review.find({ course: courseId }).populate("student", "name");
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  res.status(200).json({
    success: true,
    count: reviews.length,
    avgRating: Number(avgRating.toFixed(1)),
    data: reviews
  });
});

module.exports = {
  listCourses,
  getCourseById,
  getCourseReviews
};

