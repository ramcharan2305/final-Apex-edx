const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    topic: {
      type: String,
      required: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    goal: {
      type: String,
      default: 'Learn',
    },
    roadmapTitle: {
      type: String,
    },
    generatedSteps: [
      {
        step: Number,
        title: String,
        description: String,
        difficulty: String,
        duration: String,
        isCompleted: {
          type: Boolean,
          default: false,
        },
        quizScore: Number,
        studyExplanation: String,
        studyVideos: [{
          title: String,
          url: String,
        }],
      },
    ],
    currentStep: {
      type: Number,
      default: 1,
    },
    completionStatus: {
      type: Number,
      default: 0,
    },
    totalSteps: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Roadmap', roadmapSchema);
