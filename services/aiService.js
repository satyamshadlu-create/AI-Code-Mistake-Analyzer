const OpenAI = require('openai');

// Initialize OpenAI client (works with both OpenAI and OpenRouter)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
});

const MISTAKE_TYPES = [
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
];

const analyzeCode = async (problemDescription, language, code, errorOutput) => {
  const systemPrompt = `You are an expert code analyzer and programming tutor. Your task is to analyze code submissions, detect mistakes, classify them, and provide learning insights.

You MUST respond with ONLY a valid JSON object (no markdown, no extra text) in this exact format:
{
  "errorDetected": "A clear description of the error or mistake found in the code",
  "mistakeType": "One of: ${MISTAKE_TYPES.join(', ')}",
  "topic": "The programming topic this mistake relates to (e.g., 'Arrays', 'Loops', 'Recursion', 'Object-Oriented Programming', 'Error Handling', 'Async Programming', etc.)",
  "explanation": "A detailed explanation of why this is wrong and what the programmer misunderstood",
  "correctedCode": "The corrected version of the code",
  "learningInsight": "A learning tip or concept that will help the programmer avoid this mistake in the future",
  "difficulty": "beginner, intermediate, or advanced"
}

Important:
- Be specific and educational in your explanations
- The topic should be a general programming concept, not too specific
- Always provide corrected code when possible
- The learning insight should be memorable and practical
- Respond with ONLY valid JSON, no markdown code blocks`;

  const userPrompt = `Analyze this code submission:

**Problem Description:**
${problemDescription}

**Programming Language:**
${language}

**Code:**
\`\`\`${language}
${code}
\`\`\`

**Error Output (if any):**
${errorOutput || 'No error output provided'}

Please analyze this code, identify any mistakes, and provide your analysis. Respond with ONLY valid JSON.`;

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3
    });

    let content = response.choices[0].message.content;
    
    // Clean up response - remove markdown code blocks if present
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const analysis = JSON.parse(content);

    // Validate and sanitize the response
    if (!MISTAKE_TYPES.includes(analysis.mistakeType)) {
      analysis.mistakeType = 'other';
    }

    if (!['beginner', 'intermediate', 'advanced'].includes(analysis.difficulty)) {
      analysis.difficulty = 'intermediate';
    }

    return {
      success: true,
      analysis: {
        errorDetected: analysis.errorDetected || 'Unable to detect specific error',
        mistakeType: analysis.mistakeType,
        topic: analysis.topic || 'General Programming',
        explanation: analysis.explanation || 'No explanation available',
        correctedCode: analysis.correctedCode || '',
        learningInsight: analysis.learningInsight || 'Keep practicing!',
        difficulty: analysis.difficulty
      }
    };

  } catch (error) {
    console.error('AI Analysis error:', error);
    
    // Check for specific error types
    if (error.code === 'insufficient_quota') {
      return {
        success: false,
        error: 'API quota exceeded. Please check your API key and billing.'
      };
    }
    
    if (error.code === 'invalid_api_key') {
      return {
        success: false,
        error: 'Invalid API key. Please check your configuration.'
      };
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: 'AI returned invalid response format. Please try again.'
      };
    }

    return {
      success: false,
      error: error.message || 'Failed to analyze code. Please try again later.'
    };
  }
};

const generatePracticeRecommendations = async (weakTopics, mistakeTypes) => {
  if (!weakTopics || weakTopics.length === 0) {
    return {
      success: true,
      recommendations: []
    };
  }

  const systemPrompt = `You are a programming tutor. Based on a student's weak areas, provide personalized practice recommendations including specific LeetCode problems.

You MUST respond with ONLY a valid JSON object (no markdown, no extra text) in this exact format:
{
  "recommendations": [
    {
      "topic": "The topic to practice",
      "description": "Why this topic needs attention",
      "exercises": ["Exercise 1", "Exercise 2", "Exercise 3"],
      "resources": ["Resource or tip 1", "Resource or tip 2"],
      "leetcodeQuestions": [
        {
          "title": "Two Sum",
          "number": 1,
          "difficulty": "Easy",
          "url": "https://leetcode.com/problems/two-sum/"
        },
        {
          "title": "Valid Parentheses",
          "number": 20,
          "difficulty": "Easy",
          "url": "https://leetcode.com/problems/valid-parentheses/"
        }
      ],
      "priority": "high"
    }
  ]
}

Priority must be one of: "high", "medium", or "low".
Difficulty must be one of: "Easy", "Medium", or "Hard".
Include 3-5 relevant LeetCode questions per topic, ordered from easier to harder.
Use real LeetCode problem numbers and correct URLs.`;

  const userPrompt = `The student has the following weak areas:

**Topics with most mistakes:**
${weakTopics.map((t, i) => `${i + 1}. ${t._id} (${t.count} mistakes)`).join('\n')}

**Common mistake types:**
${mistakeTypes.map((m, i) => `${i + 1}. ${m._id.replace(/_/g, ' ')} (${m.count} occurrences)`).join('\n')}

Please provide 3-5 personalized practice recommendations to help this student improve. Include 3-5 specific LeetCode problems for each topic that will help them practice. Respond with ONLY valid JSON.`;

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.5
    });

    let content = response.choices[0].message.content;
    
    // Clean up response - remove markdown code blocks if present
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const result = JSON.parse(content);

    return {
      success: true,
      recommendations: result.recommendations || []
    };

  } catch (error) {
    console.error('Practice recommendations error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate recommendations',
      recommendations: []
    };
  }
};

module.exports = {
  analyzeCode,
  generatePracticeRecommendations
};
