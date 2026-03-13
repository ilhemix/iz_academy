const express = require("express");
const { body, param } = require("express-validator");
const {
  createInstructor,
  getUsers,
  updateUserStatus,
  deleteUser,
  getAllCourses,
  deleteCourseByAdmin,
  getPlatformStats
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect, authorize("admin"));

router.post(
  "/instructors",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
      .withMessage("Password must include upper, lower, and number")
  ],
  validateRequest,
  createInstructor
);

router.get("/users", getUsers);
router.patch(
  "/users/:userId/status",
  [
    param("userId").isMongoId().withMessage("Invalid user id"),
    body("isActive").isBoolean().withMessage("isActive must be boolean")
  ],
  validateRequest,
  updateUserStatus
);
router.delete(
  "/users/:userId",
  [param("userId").isMongoId().withMessage("Invalid user id")],
  validateRequest,
  deleteUser
);

router.get("/courses", getAllCourses);
router.delete(
  "/courses/:courseId",
  [param("courseId").isMongoId().withMessage("Invalid course id")],
  validateRequest,
  deleteCourseByAdmin
);

router.get("/stats", getPlatformStats);

module.exports = router;

