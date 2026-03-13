const express = require("express");
const { body, param } = require("express-validator");
const {
  enrollCourse,
  myEnrollments,
  updateProgress,
  leaveReview
} = require("../controllers/studentController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect, authorize("student"));

router.get("/enrollments/me", myEnrollments);

router.post(
  "/courses/:courseId/enroll",
  [param("courseId").isMongoId().withMessage("Invalid course id")],
  validateRequest,
  enrollCourse
);

router.patch(
  "/courses/:courseId/progress",
  [
    param("courseId").isMongoId().withMessage("Invalid course id"),
    body("completedLessons").isArray().withMessage("completedLessons must be an array")
  ],
  validateRequest,
  updateProgress
);

router.post(
  "/courses/:courseId/reviews",
  [
    param("courseId").isMongoId().withMessage("Invalid course id"),
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1-5"),
    body("comment").optional().isString().isLength({ max: 1000 })
  ],
  validateRequest,
  leaveReview
);

module.exports = router;

