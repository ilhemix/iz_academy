const User = require("../models/User");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const generateToken = require("../utils/generateToken");

const sendAuthResponse = (res, user) => {
  const token = generateToken({ id: user._id, role: user.role });
  const cookieDays = Number(process.env.JWT_COOKIE_EXPIRES_DAYS || 7);

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: cookieDays * 24 * 60 * 60 * 1000
  });

  res.status(200).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

const studentSignup = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return next(new AppError("Email already registered.", 409));

  const student = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: "student"
  });

  sendAuthResponse(res, student);
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) return next(new AppError("Invalid email or password.", 401));
  if (!user.isActive) return next(new AppError("Account is inactive.", 403));

  const ok = await user.comparePassword(password);
  if (!ok) return next(new AppError("Invalid email or password.", 401));

  sendAuthResponse(res, user);
});

const me = catchAsync(async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

const logout = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ success: true, message: "Logged out." });
};

module.exports = {
  studentSignup,
  login,
  me,
  logout
};

