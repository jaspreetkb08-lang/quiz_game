# CodeNeon: System Architecture & Gamification Design

## 1. System Design (Microservices Architecture)
CodeNeon is designed as a distributed system to ensure scalability and isolation of high-compute tasks (like code execution).

- **API Gateway**: Handles authentication, rate limiting, and routing.
- **User Service**: Manages profiles, XP, levels, and achievements.
- **Challenge Service**: Manages the repository of coding problems and batches.
- **Judge Service (The Core)**: A pool of worker nodes that pull submissions from a queue (RabbitMQ/Kafka), execute them in isolated Docker containers, and report results.
- **Leaderboard Service**: Uses Redis Sorted Sets for real-time ranking and seasonal resets.

## 2. Database Schema (ER Diagram Logic)
- **Users**: `id, username, email, password_hash, total_xp, level, current_streak, last_active`
- **Challenges**: `id, title, description, difficulty_id, batch_id, base_xp, starter_code, test_cases_json`
- **Submissions**: `id, user_id, challenge_id, code, status (Success/Fail), xp_earned, execution_time`
- **Achievements**: `id, name, description, icon_url, criteria_json`
- **SkillTree**: `id, node_name, parent_node_id, required_level, unlock_cost_xp`

## 3. XP Formula
To ensure a balanced progression, we use a logarithmic leveling scale:
`Level = floor(sqrt(TotalXP / 100)) + 1`

**XP per Submission**:
`XP_Earned = BaseXP * DifficultyMultiplier * StreakMultiplier`
- Easy: 1.0x
- Medium: 1.5x
- Hard: 2.5x
- Pro: 4.0x
- **Streak Bonus**: +0.1x per day (capped at 2.0x).

## 4. Anti-Cheating Strategy
- **Plagiarism Detection**: MOSS (Measure of Software Similarity) algorithm to compare submissions against other users and public solutions.
- **Execution Fingerprinting**: Detecting "hardcoded" returns by running hidden test cases with randomized inputs.
- **Rate Limiting**: Preventing brute-force submission attempts.

## 5. Challenge Evaluation (Judge System)
We use a **Docker-based Sandbox**:
1. Submission is received and placed in a queue.
2. A worker pulls the submission and spins up a ephemeral Docker container (e.g., `node:alpine` or `python:slim`).
3. The container has no network access and limited CPU/Memory (e.g., 128MB RAM, 0.5 CPU).
4. Code is executed against test cases.
5. Container is destroyed immediately after execution.

## 6. Monetization Strategy
- **Freemium Model**: Beginner and Intermediate batches are free.
- **Neon Pro Subscription**: Unlocks Advanced/Pro batches, exclusive skill tree nodes, and ad-free experience.
- **B2B Licensing**: White-label version for tech companies to use for internal training or recruitment.

## 7. Gamification Psychology
- **Variable Rewards**: Random "Loot Crates" (XP boosts) for completing hard challenges.
- **Loss Aversion**: Streaks encourage daily login to avoid losing the multiplier.
- **Social Proof**: Real-time leaderboards and "Hall of Fame" for seasonal winners.
- **Flow State**: Challenges are mapped to skill levels to keep users in the "Goldilocks Zone" (not too easy, not too hard).

## 8. Security Considerations
- **Code Injection**: Strict container isolation and syscall filtering (seccomp).
- **Data Privacy**: GDPR compliant data handling and encrypted user secrets.
- **DDoS Protection**: Cloudflare integration for API endpoints.

## 9. Future Expansion
- **Multiplayer "Code Duels"**: Real-time 1v1 competitive coding.
- **AI Tutor**: Integrated Gemini-powered assistant for personalized hints.
- **Mobile App**: Native iOS/Android apps with offline learning modes.
