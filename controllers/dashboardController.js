const Mistake = require('../models/Mistake');
const aiService = require('../services/aiService');
const mongoose = require('mongoose');

// GET - Dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get statistics in parallel
    const [
      totalMistakes,
      weakTopics,
      mistakeTypeStats,
      recentMistakes,
      languageStats
    ] = await Promise.all([
      Mistake.countDocuments({ user: userId }),
      Mistake.getWeakTopics(userId),
      Mistake.getMistakeTypeStats(userId),
      Mistake.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5),
      Mistake.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    // Format mistake types for display
    const formattedMistakeTypes = mistakeTypeStats.map(m => ({
      type: m._id.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      count: m.count
    }));

    res.render('dashboard', {
      title: 'Dashboard',
      totalMistakes,
      weakTopics,
      mistakeTypeStats: formattedMistakeTypes,
      recentMistakes,
      languageStats
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    req.flash('error_msg', 'An error occurred loading the dashboard');
    res.render('dashboard', {
      title: 'Dashboard',
      totalMistakes: 0,
      weakTopics: [],
      mistakeTypeStats: [],
      recentMistakes: [],
      languageStats: []
    });
  }
};

// GET - Practice Recommendations
exports.getPractice = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user's weak areas
    const [weakTopics, mistakeTypeStats] = await Promise.all([
      Mistake.getWeakTopics(userId),
      Mistake.getMistakeTypeStats(userId)
    ]);

    // If user has no mistakes, show empty state
    if (weakTopics.length === 0) {
      return res.render('practice', {
        title: 'Practice Recommendations',
        recommendations: [],
        weakTopics: [],
        hasData: false
      });
    }

    // Generate AI-powered recommendations
    const result = await aiService.generatePracticeRecommendations(
      weakTopics,
      mistakeTypeStats
    );

    res.render('practice', {
      title: 'Practice Recommendations',
      recommendations: result.recommendations || [],
      weakTopics,
      hasData: true,
      aiError: result.success ? null : result.error
    });

  } catch (error) {
    console.error('Practice recommendations error:', error);
    req.flash('error_msg', 'An error occurred loading recommendations');
    res.render('practice', {
      title: 'Practice Recommendations',
      recommendations: [],
      weakTopics: [],
      hasData: false
    });
  }
};
