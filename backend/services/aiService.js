const OpenAI = require("openai").default;

// Validate environment variables on startup
if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
  console.error(`
╔═══════════════════════════════════════════════════════════════╗
║                    ⚠️  CONFIGURATION ERROR                     ║
╠═══════════════════════════════════════════════════════════════╣
║  OpenAI API Key is missing or not configured!                 ║
║                                                                ║
║  To fix this:                                                  ║
║  1. Go to: https://platform.openai.com/api-keys               ║
║  2. Create a new API key                                       ║
║  3. Copy the key (starts with sk-)                            ║
║  4. Update backend/.env file:                                  ║
║     OPENAI_API_KEY=sk-your-actual-key-here                    ║
║  5. Restart the backend server                                 ║
╚═══════════════════════════════════════════════════════════════╝
  `);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate AI-enhanced resume content
 * @param {string} resumeText - Current resume content
 * @param {string} jobDescription - Target job description
 * @param {string} role - Target role/position
 * @returns {Promise<string>} - JSON string with enhanced resume content
 */
const generateResume = async (resumeText, jobDescription, role = "general") => {
  try {
    // Validate API key before making request
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
      throw new Error('OpenAI API key is not configured. Please update backend/.env file.');
    }

    const prompt = `
You are a professional resume writer and ATS optimization expert.

Target Role: ${role}

Rules:
- Use strong action verbs
- Focus on skills relevant to the target role
- Optimize for ATS keyword matching
- Keep content concise and impactful
- Quantify achievements where possible

Return ONLY valid JSON with these keys:
summary
experience
skills
projects

Resume:
${resumeText}

Job Description:
${jobDescription}
`;

    console.log('🤖 Calling OpenAI API for resume enhancement...');
    
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 2000
    });

    console.log('✅ OpenAI API call successful');
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error('❌ OpenAI API Error:', error);
    
    // Provide specific error messages based on error type
    if (error.code === 'invalid_api_key') {
      throw new Error('Invalid OpenAI API key. Please check your backend/.env configuration.');
    } else if (error.code === 'insufficient_quota') {
      throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account.');
    } else if (error.code === 'rate_limit_exceeded') {
      throw new Error('Rate limit exceeded. Please try again in a few moments.');
    } else if (error.message && error.message.includes('API key')) {
      throw new Error('OpenAI API key error. Please verify your API key in backend/.env');
    } else if (error.message) {
      throw new Error(`OpenAI API Error: ${error.message}`);
    } else {
      throw new Error('Failed to connect to OpenAI. Please check your internet connection and API key.');
    }
  }
};

/**
 * Enhance specific resume sections with AI
 * @param {string} section - Section to enhance (summary, experience, skills)
 * @param {string} content - Current section content
 * @param {string} context - Job context
 * @returns {Promise<string>} - Enhanced section content
 */
const enhanceSection = async (section, content, context = "") => {
  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
      throw new Error('OpenAI API key is not configured');
    }

    const prompts = {
      summary: `Rewrite this professional summary to be more impactful and ATS-friendly. Context: ${context}\n\nCurrent summary:\n${content}`,
      experience: `Enhance these work experience bullet points with stronger action verbs and quantifiable results. Context: ${context}\n\nCurrent experience:\n${content}`,
      skills: `Organize and optimize this skills list for ATS. Include relevant keywords for: ${context}\n\nCurrent skills:\n${content}`
    };

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompts[section] || content }],
      temperature: 0.3,
      max_tokens: 1000
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Section Enhancement Error:', error);
    throw error;
  }
};

/**
 * Test OpenAI connection
 * @returns {Promise<boolean>} - True if connection successful
 */
const testConnection = async () => {
  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
      return false;
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "Test" }],
      max_tokens: 5
    });

    return response.choices && response.choices.length > 0;
  } catch (error) {
    console.error('OpenAI Connection Test Failed:', error.message);
    return false;
  }
};

module.exports = { 
  generateResume,
  enhanceSection,
  testConnection
};
