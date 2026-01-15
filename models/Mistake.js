const mongoose = require('mongoose');

const mistakeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemDescription: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'python', 'java', 'cpp', 'csharp', 'ruby', 'go', 'php', 'typescript', 'other']
  },
  code: {
    type: String,
    required: true
  },
  errorOutput: {
    type: String,
    default: ''
  },
  analysis: {
    errorDetected: {
      type: String,
      required: true
    },
    mistakeType: {
      type: String,
      required: true,
      enum: [
        'syntax_error',
        'logic_error',
        'runtime_error',
        'type_error',
        'null_reference',
        'off_by_one',
        'infinite_loop',
        'memory_leak',
        'scope_issue',
        'async_await_error',
        'algorithm_error',
        'data_structure_misuse',
        'api_misuse',
        'security_vulnerability',
        'performance_issue',
        'other'
      ]
    },
    topic: {
      type: String,
      required: true
    },
    explanation: {
      type: String,
      required: true
    },
    correctedCode: {
      type: String,
      default: ''
    },
    learningInsight: {
      type: String,
      required: true
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient querying
mistakeSchema.index({ user: 1, createdAt: -1 });
mistakeSchema.index({ user: 1, 'analysis.topic': 1 });
mistakeSchema.index({ user: 1, 'analysis.mistakeType': 1 });

// Static method to get topic statistics for a user
mistakeSchema.statics.getTopicStats = async function(userId) {
  return this.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: '$analysis.topic',
        count: { $sum: 1 },
        mistakeTypes: { $push: '$analysis.mistakeType' }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Static method to get mistake type statistics for a user
mistakeSchema.statics.getMistakeTypeStats = async function(userId) {
  return this.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: '$analysis.mistakeType',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Static method to get weak topics (top 5 with most mistakes)
mistakeSchema.statics.getWeakTopics = async function(userId) {
  return this.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: '$analysis.topic',
        count: { $sum: 1 },
        recentMistake: { $max: '$createdAt' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);
};

module.exports = mongoose.model('Mistake', mistakeSchema);
