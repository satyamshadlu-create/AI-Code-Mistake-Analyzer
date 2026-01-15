const Mistake = require('../models/Mistake');
const aiService = require('../services/aiService');
const mongoose = require('mongoose');

// GET - Submit Code Page
exports.getSubmit = (req, res) => {
  res.render('submit', { 
    title: 'Submit Code',
    languages: [
      { value: 'javascript', label: 'JavaScript' },
      { value: 'python', label: 'Python' },
      { value: 'java', label: 'Java' },
      { value: 'cpp', label: 'C++' },
      { value: 'csharp', label: 'C#' },
      { value: 'typescript', label: 'TypeScript' },
      { value: 'ruby', label: 'Ruby' },
      { value: 'go', label: 'Go' },
      { value: 'php', label: 'PHP' },
      { value: 'other', label: 'Other' }
    ]
  });
};

// POST - Analyze Code
exports.postSubmit = async (req, res) => {
  try {
    const { problemDescription, language, code, errorOutput } = req.body;

    // Validation
    const errors = [];

    if (!problemDescription || problemDescription.trim().length < 10) {
      errors.push('Please provide a problem description (at least 10 characters)');
    }

    if (!language) {
      errors.push('Please select a programming language');
    }

    if (!code || code.trim().length < 5) {
      errors.push('Please provide your code (at least 5 characters)');
    }

    if (errors.length > 0) {
      return res.render('submit', {
        title: 'Submit Code',
        errors,
        problemDescription,
        language,
        code,
        errorOutput,
        languages: [
          { value: 'javascript', label: 'JavaScript' },
          { value: 'python', label: 'Python' },
          { value: 'java', label: 'Java' },
          { value: 'cpp', label: 'C++' },
          { value: 'csharp', label: 'C#' },
          { value: 'typescript', label: 'TypeScript' },
          { value: 'ruby', label: 'Ruby' },
          { value: 'go', label: 'Go' },
          { value: 'php', label: 'PHP' },
          { value: 'other', label: 'Other' }
        ]
      });
    }

    // Call AI service for analysis
    const result = await aiService.analyzeCode(
      problemDescription.trim(),
      language,
      code.trim(),
      errorOutput ? errorOutput.trim() : ''
    );

    if (!result.success) {
      req.flash('error_msg', result.error || 'Failed to analyze code');
      return res.redirect('/code/submit');
    }

    // Save mistake to database
    const mistake = new Mistake({
      user: req.user._id,
      problemDescription: problemDescription.trim(),
      language,
      code: code.trim(),
      errorOutput: errorOutput ? errorOutput.trim() : '',
      analysis: result.analysis
    });

    await mistake.save();

    req.flash('success_msg', 'Code analyzed successfully!');
    res.redirect(`/code/analysis/${mistake._id}`);

  } catch (error) {
    console.error('Code submission error:', error);
    req.flash('error_msg', 'An error occurred while analyzing your code');
    res.redirect('/code/submit');
  }
};

// GET - View Single Analysis Result
exports.getAnalysis = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      req.flash('error_msg', 'Invalid analysis ID');
      return res.redirect('/dashboard');
    }

    const mistake = await Mistake.findOne({
      _id: id,
      user: req.user._id
    });

    if (!mistake) {
      req.flash('error_msg', 'Analysis not found');
      return res.redirect('/dashboard');
    }

    res.render('analysis', {
      title: 'Analysis Result',
      mistake
    });

  } catch (error) {
    console.error('Get analysis error:', error);
    req.flash('error_msg', 'An error occurred');
    res.redirect('/dashboard');
  }
};

// GET - History Page
exports.getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const [mistakes, total] = await Promise.all([
      Mistake.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Mistake.countDocuments({ user: req.user._id })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.render('history', {
      title: 'Mistake History',
      mistakes,
      currentPage: page,
      totalPages,
      total
    });

  } catch (error) {
    console.error('Get history error:', error);
    req.flash('error_msg', 'An error occurred');
    res.redirect('/dashboard');
  }
};
