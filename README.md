# AI Code Mistake Analyzer

An AI-powered coding mistake analyzer built with Express.js and EJS. Submit your code, get instant AI analysis, track your weak topics, and receive personalized practice recommendations.

## Features

- **User Authentication**: Register, login, and logout with session-based auth
- **Code Analysis**: Submit code with problem description and error output
- **AI-Powered Detection**: Uses OpenAI/OpenRouter for 3-step analysis:
  - Error detection
  - Mistake classification
  - Learning insight generation
- **Mistake History**: Track all your analyzed code submissions
- **Weak Topic Tracking**: Identify areas that need improvement
- **Practice Recommendations**: Get personalized suggestions based on your mistakes
- **Beautiful Dashboard**: Visual summary of your progress

## Tech Stack

- **Backend**: Node.js, Express.js
- **View Engine**: EJS (server-side rendering)
- **Database**: MongoDB with Mongoose
- **Authentication**: express-session + bcrypt
- **AI Integration**: OpenAI API (compatible with OpenRouter)

## Project Structure

```
├── server.js              # Main application entry point
├── package.json           # Dependencies and scripts
├── .env.example           # Environment variables template
├── controllers/           # Route handlers
│   ├── authController.js
│   ├── codeController.js
│   └── dashboardController.js
├── models/                # Mongoose schemas
│   ├── User.js
│   └── Mistake.js
├── routes/                # Express routes
│   ├── auth.js
│   ├── code.js
│   └── dashboard.js
├── services/              # Business logic
│   └── aiService.js
├── middleware/            # Custom middleware
│   └── auth.js
├── views/                 # EJS templates
│   ├── partials/
│   │   ├── header.ejs
│   │   ├── footer.ejs
│   │   └── messages.ejs
│   ├── home.ejs
│   ├── login.ejs
│   ├── register.ejs
│   ├── dashboard.ejs
│   ├── submit.ejs
│   ├── analysis.ejs
│   ├── history.ejs
│   ├── practice.ejs
│   ├── 404.ejs
│   └── error.ejs
└── public/                # Static assets
    └── css/
        └── style.css
```

## Prerequisites

- Node.js 18+ 
- MongoDB (local or cloud like MongoDB Atlas)
- OpenAI API key or OpenRouter API key

## Installation

1. **Clone the repository**
   ```bash
   cd "AI PPPP"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure:
   - `MONGODB_URI`: Your MongoDB connection string
   - `SESSION_SECRET`: A strong random string for session encryption
   - `OPENAI_API_KEY`: Your OpenAI or OpenRouter API key
   - `OPENAI_BASE_URL`: Leave empty for OpenAI, or set to `https://openrouter.ai/api/v1` for OpenRouter
   - `OPENAI_MODEL`: The model to use (e.g., `gpt-4o-mini`, `gpt-4o`, etc.)

4. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

5. **Run the application**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

6. **Open in browser**
   ```
   http://localhost:3000
   ```

## Usage

1. **Register** an account at `/register`
2. **Login** at `/login`
3. **Submit Code** at `/code/submit`:
   - Enter a problem description
   - Select programming language
   - Paste your code
   - Optionally add error output
   - Click "Analyze Code"
4. **View Results** with AI analysis including:
   - Error detection
   - Mistake type classification
   - Topic identification
   - Detailed explanation
   - Corrected code
   - Learning insight
5. **Dashboard** shows:
   - Total analyses count
   - Weak topics (most mistakes)
   - Mistake type distribution
   - Recent analyses
6. **Practice Recommendations** at `/dashboard/practice`:
   - AI-generated suggestions based on your weak areas
   - Specific exercises to improve

## API Configuration

### Using OpenAI (Default)
```env
OPENAI_API_KEY=sk-your-openai-key
OPENAI_BASE_URL=
OPENAI_MODEL=gpt-4o-mini
```

### Using OpenRouter
```env
OPENAI_API_KEY=sk-or-your-openrouter-key
OPENAI_BASE_URL=https://openrouter.ai/api/v1
OPENAI_MODEL=openai/gpt-4o-mini
```

## Mistake Types

The analyzer classifies mistakes into these categories:
- Syntax Error
- Logic Error
- Runtime Error
- Type Error
- Null Reference
- Off-by-One
- Infinite Loop
- Memory Leak
- Scope Issue
- Async/Await Error
- Algorithm Error
- Data Structure Misuse
- API Misuse
- Security Vulnerability
- Performance Issue

## Development

```bash
# Run in development mode with nodemon
npm run dev

# Run in production mode
npm start
```

## License

MIT
"# AI-Code-Mistake-Analyzer" 
