import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("codeneon.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    streak INTEGER DEFAULT 0,
    last_submission_date TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS challenges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    difficulty TEXT, -- 'Easy', 'Medium', 'Hard'
    language TEXT,
    base_xp INTEGER,
    starter_code TEXT,
    solution_regex TEXT,
    batch TEXT, -- 'Beginner', 'Intermediate', 'Advanced', 'Pro'
    type TEXT DEFAULT 'coding', -- 'coding' or 'quiz'
    options TEXT -- JSON string for MCQ options
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    challenge_id INTEGER,
    status TEXT,
    xp_earned INTEGER,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(challenge_id) REFERENCES challenges(id)
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    icon TEXT
  );

  CREATE TABLE IF NOT EXISTS user_achievements (
    user_id INTEGER,
    achievement_id INTEGER,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(user_id, achievement_id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(achievement_id) REFERENCES achievements(id)
  );
`);

// Seed initial challenges if empty
const challengeCount = db.prepare("SELECT COUNT(*) as count FROM challenges").get() as { count: number };
if (challengeCount.count === 0) {
  const insertChallenge = db.prepare(`
    INSERT INTO challenges (title, description, difficulty, language, base_xp, starter_code, solution_regex, batch, type, options)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // JavaScript Challenges
  insertChallenge.run("Hello World", "Return the string 'Hello World'", "Easy", "javascript", 100, "function solution() {\n  return 'Hello World';\n}", "Hello World", "Beginner", "coding", null);
  insertChallenge.run("Sum of Two", "Return the sum of a and b", "Easy", "javascript", 150, "function solution(a, b) {\n  return a + b;\n}", "return\\s+a\\s*\\+\\s*b", "Beginner", "coding", null);
  insertChallenge.run("Array Reverse", "Reverse the given array using the .reverse() method", "Medium", "javascript", 300, "function solution(arr) {\n  return arr.reverse();\n}", "reverse", "Intermediate", "coding", null);
  insertChallenge.run("Fibonacci", "Return the nth fibonacci number", "Hard", "javascript", 600, "function solution(n) {\n  if (n <= 1) return n;\n  return solution(n - 1) + solution(n - 2);\n}", "solution\\(", "Advanced", "coding", null);
  insertChallenge.run("Object Keys", "Return the keys of an object", "Medium", "javascript", 250, "function solution(obj) {\n  return Object.keys(obj);\n}", "Object\\.keys", "Intermediate", "coding", null);

  // JavaScript MCQs
  insertChallenge.run("JS Types", "Which of these is NOT a primitive type in JavaScript?", "Easy", "javascript", 50, null, "Object", "Beginner", "quiz", JSON.stringify(["String", "Number", "Boolean", "Object"]));
  insertChallenge.run("JS Equality", "What is the result of 1 == '1' in JavaScript?", "Easy", "javascript", 50, null, "true", "Beginner", "quiz", JSON.stringify(["true", "false", "undefined", "Error"]));

  // Python Challenges
  insertChallenge.run("Python Print", "Return the string 'Hello Python'", "Easy", "python", 100, "def solution():\n    return 'Hello Python'", "Hello Python", "Beginner", "coding", null);
  insertChallenge.run("Python Sum", "Return the sum of x and y", "Medium", "python", 250, "def solution(x, y):\n    return x + y", "return\\s+x\\s*\\+\\s*y", "Intermediate", "coding", null);
  insertChallenge.run("Python List", "Append 1 to the list", "Easy", "python", 120, "def solution(l):\n    l.append(1)\n    return l", "append", "Beginner", "coding", null);

  // Python MCQs
  insertChallenge.run("Python Indentation", "What character is used to define a block of code in Python?", "Easy", "python", 50, null, "Indentation", "Beginner", "quiz", JSON.stringify(["Curly braces", "Parentheses", "Indentation", "Semicolons"]));

  // C++ MCQs
  insertChallenge.run("CPP Pointers", "What operator is used to get the address of a variable in C++?", "Easy", "cpp", 60, null, "&", "Beginner", "quiz", JSON.stringify(["*", "&", "->", "."]));
  insertChallenge.run("CPP OOP", "Which keyword is used to inherit a class in C++?", "Medium", "cpp", 100, null, ":", "Intermediate", "quiz", JSON.stringify(["extends", "implements", ":", "inherits"]));

  // Java MCQs
  insertChallenge.run("Java Platform", "Which component is responsible for running Java bytecode?", "Easy", "java", 60, null, "JVM", "Beginner", "quiz", JSON.stringify(["JDK", "JRE", "JVM", "JIT"]));
  insertChallenge.run("Java Strings", "Is String a primitive type in Java?", "Easy", "java", 50, null, "No", "Beginner", "quiz", JSON.stringify(["Yes", "No"]));

  // SQL MCQs
  insertChallenge.run("SQL Select", "Which keyword is used to retrieve data from a database?", "Easy", "sql", 50, null, "SELECT", "Beginner", "quiz", JSON.stringify(["GET", "FETCH", "SELECT", "EXTRACT"]));
  insertChallenge.run("SQL Join", "Which JOIN returns all records when there is a match in either left or right table?", "Medium", "sql", 120, null, "FULL OUTER JOIN", "Intermediate", "quiz", JSON.stringify(["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"]));

  // Ruby MCQs
  insertChallenge.run("Ruby Philosophy", "What is the primary philosophy of Ruby?", "Easy", "ruby", 50, null, "Developer Happiness", "Beginner", "quiz", JSON.stringify(["Performance", "Developer Happiness", "Strict Typing", "Memory Safety"]));
  insertChallenge.run("Ruby Blocks", "Which keyword is used to yield control to a block in Ruby?", "Medium", "ruby", 100, null, "yield", "Intermediate", "quiz", JSON.stringify(["call", "run", "yield", "execute"]));

  // Seed Achievements
  const insertAchievement = db.prepare("INSERT INTO achievements (name, description, icon) VALUES (?, ?, ?)");
  insertAchievement.run("Neon Initiate", "Reached Level 2", "Zap");
  insertAchievement.run("Cyber Architect", "Reached Level 5", "Cpu");
  insertAchievement.run("Neural Master", "Reached Level 10", "Trophy");
  insertAchievement.run("Code Runner", "Completed 5 challenges", "Terminal");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/user/:username", (req, res) => {
    const { username } = req.params;
    let user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;
    if (!user) {
      db.prepare("INSERT INTO users (username) VALUES (?)").run(username);
      user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
    }
    
    // Get achievements
    const achievements = db.prepare(`
      SELECT a.* FROM achievements a
      JOIN user_achievements ua ON a.id = ua.achievement_id
      WHERE ua.user_id = ?
    `).all(user.id);
    
    res.json({ ...user, achievements });
  });

  app.get("/api/challenges", (req, res) => {
    const { language, batch } = req.query;
    let query = "SELECT * FROM challenges WHERE 1=1";
    const params = [];
    if (language) {
      query += " AND language = ?";
      params.push(language);
    }
    if (batch) {
      query += " AND batch = ?";
      params.push(batch);
    }
    const challenges = db.prepare(query).all(...params);
    res.json(challenges);
  });

  app.post("/api/submit", (req, res) => {
    const { username, challengeId, code } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;
    const challenge = db.prepare("SELECT * FROM challenges WHERE id = ?").get(challengeId) as any;

    if (!user || !challenge) return res.status(404).json({ error: "User or Challenge not found" });

    let isCorrect = false;
    if (challenge.type === 'quiz') {
      isCorrect = challenge.solution_regex === code;
    } else {
      isCorrect = new RegExp(challenge.solution_regex, "i").test(code);
    }

    if (isCorrect) {
      const xpEarned = challenge.base_xp;
      const newXp = user.xp + xpEarned;
      const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
      const newAchievements: any[] = [];

      db.prepare("UPDATE users SET xp = ?, level = ? WHERE id = ?").run(newXp, newLevel, user.id);
      db.prepare("INSERT INTO submissions (user_id, challenge_id, status, xp_earned) VALUES (?, ?, ?, ?)").run(user.id, challenge.id, "Success", xpEarned);

      // Check for level-based achievements
      if (newLevel >= 2) checkAndAward(user.id, "Neon Initiate", newAchievements);
      if (newLevel >= 5) checkAndAward(user.id, "Cyber Architect", newAchievements);
      if (newLevel >= 10) checkAndAward(user.id, "Neural Master", newAchievements);
      
      const submissionCount = db.prepare("SELECT COUNT(*) as count FROM submissions WHERE user_id = ? AND status = 'Success'").get(user.id) as any;
      if (submissionCount.count >= 5) checkAndAward(user.id, "Code Runner", newAchievements);

      res.json({ success: true, xpEarned, newXp, newLevel, newAchievements });
    } else {
      db.prepare("INSERT INTO submissions (user_id, challenge_id, status, xp_earned) VALUES (?, ?, ?, ?)").run(user.id, challenge.id, "Failed", 0);
      res.json({ success: false, message: challenge.type === 'quiz' ? "Incorrect answer." : "Code did not pass the evaluation." });
    }
  });

  function checkAndAward(userId: number, achievementName: string, newAchievements: any[]) {
    const achievement = db.prepare("SELECT * FROM achievements WHERE name = ?").get(achievementName) as any;
    if (achievement) {
      const alreadyHas = db.prepare("SELECT 1 FROM user_achievements WHERE user_id = ? AND achievement_id = ?").get(userId, achievement.id);
      if (!alreadyHas) {
        db.prepare("INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)").run(userId, achievement.id);
        newAchievements.push(achievement);
      }
    }
  }

  app.get("/api/leaderboard", (req, res) => {
    const leaderboard = db.prepare("SELECT username, xp, level FROM users ORDER BY xp DESC LIMIT 10").all();
    res.json(leaderboard);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
