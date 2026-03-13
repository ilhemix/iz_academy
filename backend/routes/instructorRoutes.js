const express = require("express");
const { body, param } = require("express-validator");
const {
  createCourse,
  getMyCourses,
  updateCourse,
  deleteCourse,
  uploadLesson
} = require("../controllers/instructorController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect, authorize("instructor"));

router.get("/courses/mine", getMyCourses);

router.post(
  "/courses",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
    body("category").trim().notEmpty().withMessage("Category is required"),
    body("level").optional().isIn(["beginner", "intermediate", "advanced"]),
    body("price").optional().isFloat({ min: 0 }),
    body("durationHours").optional().isFloat({ min: 0 }),
    body("objectives").optional().isArray()
  ],
  validateRequest,
  createCourse
);

router.put(
  "/courses/:courseId",
  [param("courseId").isMongoId().withMessage("Invalid course id")],
  validateRequest,
  updateCourse
);

router.delete(
  "/courses/:courseId",
  [param("courseId").isMongoId().withMessage("Invalid course id")],
  validateRequest,
  deleteCourse
);

router.post(
  "/courses/:courseId/lessons",
  upload.single("lessonFile"),
  [
    param("courseId").isMongoId().withMessage("Invalid course id"),
    body("title").trim().notEmpty().withMessage("Lesson title is required")
  ],
  validateRequest,
  uploadLesson
);

module.exports = router;
