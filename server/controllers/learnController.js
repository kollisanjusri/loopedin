// server/controllers/learnController.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

const getSystemPrompt = (type, topic) => {
  // ... (same as before)
  switch (type) {
    case 'quiz':
      return `You are an expert tutor. Create a short, 5-question multiple-choice quiz about "${topic}". Provide the questions, options, and then list the correct answers at the very end under a "Correct Answers:" heading. Format it in Markdown.`;
    case 'takeaways':
      return `You are an expert analyst. Provide a list of the 5 most important key takeaways about "${topic}". Be concise and clear. Format it as a Markdown bulleted list.`;
    case 'lesson':
    default:
      return `You are an expert teacher. Provide a comprehensive, well-structured lesson about "${topic}". Use headings, bullet points, and code blocks (if relevant) to make it easy to read. Format it in Markdown.`;
  }
};

const generateLearningContent = async (req, res) => {
  const { topic, type } = req.body;

  if (!topic || !type) {
    return res.status(400).json({ message: 'Topic and type are required' });
  }

  try {
    const prompt = getSystemPrompt(type, topic);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const content = response.text();
    res.json({ content });
  } catch (error) {
    console.error('Gemini AI Error:', error);
    res.status(500).json({ message: 'Error generating content from AI' });
  }
};

module.exports = {
  generateLearningContent,
};