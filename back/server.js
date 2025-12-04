// const express = require('express');
// const cors = require('cors');
// const { GoogleGenerativeAI } = require('@google/generative-ai');
// const axios = require('axios');
// require('dotenv').config();

// const app = express();
// const port = process.env.PORT || 3001;

// app.use(cors());
// app.use(express.json());

// // Initialize Gemini
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // Agent system state
// const agentStates = new Map();

// // Web search function (using SerpAPI as example)
// async function webSearch(query) {
//   try {
//     // For production, you would use a real search API like SerpAPI
//     // const response = await axios.get('https://serpapi.com/search', {
//     //   params: {
//     //     q: query,
//     //     api_key: process.env.SERPAPI_KEY
//     //   }
//     // });
//     // return response.data.organic_results.slice(0, 5);
    
//     // Mock search results for demo
//     return [
//       {
//         title: `Latest information about ${query}`,
//         snippet: `Recent developments show significant progress in ${query}. Industry experts are optimistic about future growth.`,
//         link: `https://www.reddit.com${query.replace(/\s+/g, '-')}`
//       },
//       {
//         title: `Research study on ${query}`,
//         snippet: `A new study published this week reveals interesting findings about ${query} that could change current approaches.`,
//         link: `https://www.reddit.com${query.replace(/\s+/g, '-')}`
//       }
//     ];
//   } catch (error) {
//     console.error('Search error:', error);
//     return [{ title: 'Search unavailable', snippet: 'Search functionality is currently not available. Using Gemini knowledge only.' }];
//   }
// }

// // Research Agent
// async function researchAgent(query, state) {
//   const searchResults = await webSearch(query);
//   state.researchResults = searchResults;
//   state.lastAction = 'research';
  
//   const context = searchResults.map(r => `${r.title}: ${r.snippet}`).join('\n');
  
//   const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
//   const prompt = `Based on the following search results, provide a comprehensive research summary:\n\n${context}\n\nQuery: ${query}\n\nSummary:`;
  
//   try {
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     return response.text();
//   } catch (error) {
//     console.error('Gemini API error:', error);
//     return `Research summary: ${context}`;
//   }
// }

// // Analysis Agent
// async function analysisAgent(query, data, state) {
//   state.lastAction = 'analysis';
  
//   const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
//   const prompt = `Analyze the following data and provide insights for: ${query}\n\nData: ${JSON.stringify(data)}\n\nAnalysis:`;
  
//   try {
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     return response.text();
//   } catch (error) {
//     console.error('Gemini API error:', error);
//     return `Analysis: The data shows important patterns related to ${query}.`;
//   }
// }

// // Assistant Agent
// async function assistantAgent(query, context, state) {
//   state.lastAction = 'assistant';
//   state.conversationHistory = state.conversationHistory || [];
//   state.conversationHistory.push({ role: 'user', content: query });
  
//   const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
//   const prompt = `As an AI assistant, respond to the following query using the provided context.\n\nContext: ${JSON.stringify(context)}\n\nQuery: ${query}\n\nResponse:`;
  
//   try {
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     const text = response.text();
    
//     state.conversationHistory.push({ role: 'assistant', content: text });
//     return text;
//   } catch (error) {
//     console.error('Gemini API error:', error);
//     return 'I apologize, but I encountered an error processing your request.';
//   }
// }

// // Router to determine which agent to use
// function routeRequest(query, state) {
//   const lowerQuery = query.toLowerCase();
  
//   if (lowerQuery.includes('research') || 
//       lowerQuery.includes('search') || 
//       lowerQuery.includes('find') ||
//       lowerQuery.includes('latest')) {
//     return 'research';
//   }
  
//   if (lowerQuery.includes('analyze') || 
//       lowerQuery.includes('analysis') || 
//       lowerQuery.includes('insight') ||
//       lowerQuery.includes('trend')) {
//     return 'analysis';
//   }
  
//   return 'assistant';
// }

// // API endpoint to process queries
// app.post('/api/process', async (req, res) => {
//   try {
//     const { query, sessionId } = req.body;
    
//     if (!query) {
//       return res.status(400).json({ error: 'Query is required' });
//     }
    
//     // Get or create state for this session
//     if (!agentStates.has(sessionId)) {
//       agentStates.set(sessionId, {
//         createdAt: new Date(),
//         conversationHistory: []
//       });
//     }
    
//     const state = agentStates.get(sessionId);
//     const agentType = routeRequest(query, state);
    
//     let response;
//     switch (agentType) {
//       case 'research':
//         response = await researchAgent(query, state);
//         break;
//       case 'analysis':
//         // For analysis, we might use previous research results
//         const dataToAnalyze = state.researchResults || [{ info: 'No specific data available for analysis' }];
//         response = await analysisAgent(query, dataToAnalyze, state);
//         break;
//       case 'assistant':
//       default:
//         response = await assistantAgent(query, state, state);
//         break;
//     }
    
//     res.json({
//       response,
//       agentType,
//       sessionId,
//       timestamp: new Date().toISOString()
//     });
//   } catch (error) {
//     console.error('Processing error:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // API endpoint to get session history
// app.get('/api/session/:sessionId', (req, res) => {
//   const { sessionId } = req.params;
//   const state = agentStates.get(sessionId);
  
//   if (!state) {
//     return res.status(404).json({ error: 'Session not found' });
//   }
  
//   res.json({
//     sessionId,
//     createdAt: state.createdAt,
//     conversationHistory: state.conversationHistory || [],
//     lastAction: state.lastAction
//   });
// });

// app.listen(port, () => {
//   console.log(`Server running on port ${port}`);
// });

const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Agent system state
const agentStates = new Map();

// ✅ Dynamic Web Search function
async function webSearch(query) {
  try {
    if (process.env.SERPAPI_KEY) {
      // Real-time search using SerpAPI
      const response = await axios.get('https://serpapi.com/search.json', {
        params: {
          q: query,
          api_key: process.env.SERPAPI_KEY
        }
      });

      console.log("serpi",response);
      

      // Extract top 5 results
      return response.data.organic_results.slice(0, 5).map(r => ({
        title: r.title,
        snippet: r.snippet || r.snippet_highlighted_words?.join(" ") || "No description available",
        link: r.link
      }));
      
    }

    // 🔄 Fallback to mock Reddit-style links if SERPAPI_KEY not available
    return [
      {
        title: `Latest information about ${query}`,
        snippet: `Recent developments show significant progress in ${query}. Industry experts are optimistic about future growth.`,
        link: `https://www.reddit.com/AI-in-healthcare-2025`
      },
      {
        title: `Research study on ${query}`,
        snippet: `A new study published this week reveals interesting findings about ${query} that could change current approaches.`,
        link: `https://www.reddit.com/AI-in-healthcare-2025`

        
      }
    ];
  } catch (error) {
    console.error('Search error:', error.response?.data || error.message);
    return [{ title: 'Search unavailable', snippet: 'Search failed, using only Gemini knowledge.' }];
  }
}

// Research Agent
async function researchAgent(query, state) {
  const searchResults = await webSearch(query);
  state.researchResults = searchResults;
  state.lastAction = 'research';

  const context = searchResults.map(r => `${r.title}: ${r.snippet}`).join('\n');

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const prompt = `Based on the following search results, provide a comprehensive research summary:\n\n${context}\n\nQuery: ${query}\n\nSummary:`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return `Research summary (fallback): ${context}`;
  }
}

// Analysis Agent
async function analysisAgent(query, data, state) {
  state.lastAction = 'analysis';

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const prompt = `Analyze the following data and provide insights for: ${query}\n\nData: ${JSON.stringify(data)}\n\nAnalysis:`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return `Analysis (fallback): The data shows important patterns related to ${query}.`;
  }
}

// Assistant Agent
async function assistantAgent(query, context, state) {
  state.lastAction = 'assistant';
  state.conversationHistory = state.conversationHistory || [];
  state.conversationHistory.push({ role: 'user', content: query });

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const prompt = `As an AI assistant, respond to the following query using the provided context.\n\nContext: ${JSON.stringify(context)}\n\nQuery: ${query}\n\nResponse:`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    state.conversationHistory.push({ role: 'assistant', content: text });
    return text;
  } catch (error) {
    console.error('Gemini API error:', error);
    return 'I apologize, but I encountered an error processing your request.';
  }
}

// Router to determine which agent to use
function routeRequest(query, state) {
  const lowerQuery = query.toLowerCase();

  if (
    lowerQuery.includes('research') ||
    lowerQuery.includes('search') ||
    lowerQuery.includes('find') ||
    lowerQuery.includes('latest')
  ) {
    return 'research';
  }

  if (
    lowerQuery.includes('analyze') ||
    lowerQuery.includes('analysis') ||
    lowerQuery.includes('insight') ||
    lowerQuery.includes('trend')
  ) {
    return 'analysis';
  }

  return 'assistant';
}

// API endpoint to process queries
app.post('/api/process', async (req, res) => {
  try {
    const { query, sessionId } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Get or create state for this session
    if (!agentStates.has(sessionId)) {
      agentStates.set(sessionId, {
        createdAt: new Date(),
        conversationHistory: []
      });
    }

    const state = agentStates.get(sessionId);
    const agentType = routeRequest(query, state);

    let response;
    switch (agentType) {
      case 'research':
        response = await researchAgent(query, state);
        break;
      case 'analysis':
        const dataToAnalyze = state.researchResults || [{ info: 'No specific data available for analysis' }];
        response = await analysisAgent(query, dataToAnalyze, state);
        break;
      case 'assistant':
      default:
        response = await assistantAgent(query, state, state);
        break;
    }

    res.json({
      response,
      agentType,
      sessionId,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API endpoint to get session history
app.get('/api/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const state = agentStates.get(sessionId);

  if (!state) {
    return res.status(404).json({ error: 'Session not found' });
  }

  res.json({
    sessionId,
    createdAt: state.createdAt,
    conversationHistory: state.conversationHistory || [],
    lastAction: state.lastAction
  });
});

app.listen(port, () => {
  console.log(`✅ Server running on port ${port}`);
});
