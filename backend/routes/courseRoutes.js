const express = require("express");
const { param } = require("express-validator");
const {
  listCourses,
  getCourseById,
  getCourseReviews
} = require("../controllers/courseController");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", listCourses);
router.get(
  "/:courseId",
  [param("courseId").isMongoId().withMessage("Invalid course id")],
  validateRequest,
  getCourseById
);
router.get(
  "/:courseId/reviews",
  [param("courseId").isMongoId().withMessage("Invalid course id")],
  validateRequest,
  getCourseReviews
);

module.exports = router;

