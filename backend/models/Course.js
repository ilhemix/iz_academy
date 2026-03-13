const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    order: { type: Number, default: 1 },
    isPreview: { type: Boolean, default: false }
  },
  { _id: true, timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner"
    },
    price: { type: Number, default: 0, min: 0 },
    durationHours: { type: Number, default: 0, min: 0 },
    thumbnailUrl: { type: String, default: "" },
    objectives: [{ type: String, trim: true }],
    lessons: [lessonSchema],
    isPublished: { type: Boolean, default: true },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);

