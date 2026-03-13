const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Review = require("../models/Review");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const createInstructor = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return next(new AppError("Email already exists.", 409));

  const instructor = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: "instructor",
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: "Instructor account created.",
    data: {
      id: instructor._id,
      name: instructor.name,
      email: instructor.email,
      role: instructor.role
    }
  });
});

const getUsers = catchAsync(async (req, res) => {
  const { role, isActive, search } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (typeof isActive !== "undefined") filter.isActive = isActive === "true";
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ];
  }

  const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: users.length, data: users });
});

const updateUserStatus = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const { isActive } = req.body;

  const user = await User.findById(userId);
  if (!user) return next(new AppError("User not found.", 404));
  if (user.role === "admin") return next(new AppError("Admin status cannot be changed.", 400));

  user.isActive = Boolean(isActive);
  await user.save();

  res.status(200).json({
    success: true,
    message: "User status updated.",
    data: { id: user._id, isActive: user.isActive }
  });
});

const deleteUser = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const user = await User.findById(userId);
  if (!user) return next(new AppError("User not found.", 404));
  if (user.role === "admin") return next(new AppError("Admin account cannot be deleted.", 400));

  await User.findByIdAndDelete(userId);
  res.status(200).json({ success: true, message: "User deleted." });
});

const getAllCourses = catchAsync(async (req, res) => {
  const courses = await Course.find()
    .populate("instructor", "name email")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: courses.length, data: courses });
});

const deleteCourseByAdmin = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (!course) return next(new AppError("Course not found.", 404));

  await Promise.all([
    Course.findByIdAndDelete(courseId),
    Enrollment.deleteMany({ course: courseId }),
    Review.deleteMany({ course: courseId })
  ]);

  res.status(200).json({ success: true, message: "Course removed by admin." });
});

const getPlatformStats = catchAsync(async (req, res) => {
  const [usersCount, studentsCount, instructorsCount, coursesCount, enrollmentsCount, completedCount] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "instructor" }),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Enrollment.countDocuments({ status: "completed" })
    ]);

  const revenueAgg = await Enrollment.aggregate([
    { $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "courseInfo" } },
    { $unwind: "$courseInfo" },
    { $group: { _id: null, totalRevenue: { $sum: "$courseInfo.price" } } }
  ]);

  const totalRevenue = revenueAgg.length ? revenueAgg[0].totalRevenue : 0;

  res.status(200).json({
    success: true,
    data: {
      usersCount,
      studentsCount,
      instructorsCount,
      coursesCount,
      enrollmentsCount,
      completedCount,
      totalRevenue
    }
  });
});

module.exports = {
  createInstructor,
  getUsers,
  updateUserStatus,
  deleteUser,
  getAllCourses,
  deleteCourseByAdmin,
  getPlatformStats
};

