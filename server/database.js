// ============================================
// database.js — Database Setup & Queries
// ============================================

const Database = require('better-sqlite3');
const path = require('path');

// --- Create or open the database file ---
// This creates a file called polls.db in your server folder
// If the file already exists, it just opens it
const db = new Database(path.join(__dirname, 'polls.db'), {
  verbose: console.log  // This prints every SQL query to terminal (helpful for learning)
});

// --- Enable WAL mode ---
// WAL = Write-Ahead Logging
// Makes SQLite faster and safer for multiple users
db.pragma('journal_mode = WAL');

// ============================================
// CREATE TABLES
// ============================================
// We use "CREATE TABLE IF NOT EXISTS" so this is
// safe to run every time the server starts —
// it won't delete existing data

// --- Table 1: polls ---
// Stores the main poll information
db.exec(`
  CREATE TABLE IF NOT EXISTS polls (
    id TEXT PRIMARY KEY,
    question TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// --- Table 2: options ---
// Stores each option that belongs to a poll
// "poll_id" links each option back to its poll
db.exec(`
  CREATE TABLE IF NOT EXISTS options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id TEXT NOT NULL,
    option_text TEXT NOT NULL,
    vote_count INTEGER DEFAULT 0,
    FOREIGN KEY (poll_id) REFERENCES polls(id)
  )
`);

// --- Table 3: votes ---
// Stores each vote to prevent double voting
// We save both cookie_id AND ip_address for fairness
db.exec(`
  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id TEXT NOT NULL,
    option_id INTEGER NOT NULL,
    cookie_id TEXT NOT NULL,
    ip_address TEXT NOT NULL,
    voted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (poll_id) REFERENCES polls(id),
    FOREIGN KEY (option_id) REFERENCES options(id)
  )
`);

// ============================================
// DATABASE QUERY FUNCTIONS
// ============================================
// These are reusable functions that routes.js
// will call to read/write data

// --- Create a new poll ---
// Inserts a poll and its options into the database
function createPoll(id, question, options) {
  // Use a transaction so either ALL inserts succeed
  // or NONE do (prevents partial/broken data)
  const insertPoll = db.prepare(`
    INSERT INTO polls (id, question) VALUES (?, ?)
  `);

  const insertOption = db.prepare(`
    INSERT INTO options (poll_id, option_text) VALUES (?, ?)
  `);

  // db.transaction wraps multiple operations together
  const runTransaction = db.transaction(() => {
    insertPoll.run(id, question);
    for (const optionText of options) {
      insertOption.run(id, optionText);
    }
  });

  runTransaction();
}

// --- Get a poll by its ID ---
// Returns the poll question + all its options
function getPoll(pollId) {
  const poll = db.prepare(`
    SELECT * FROM polls WHERE id = ?
  `).get(pollId);

  if (!poll) return null;

  const options = db.prepare(`
    SELECT * FROM options WHERE poll_id = ?
  `).all(pollId);

  return { ...poll, options };
}

// --- Check if a user already voted ---
// Returns the existing vote if found, or undefined
// We check BOTH cookie AND IP address
function findExistingVote(pollId, cookieId, ipAddress) {
  return db.prepare(`
    SELECT * FROM votes
    WHERE poll_id = ?
    AND (cookie_id = ? OR ip_address = ?)
  `).get(pollId, cookieId, ipAddress);
}

// --- Record a new vote ---
// Adds a vote row AND increments the option's count
function castVote(pollId, optionId, cookieId, ipAddress) {
  const insertVote = db.prepare(`
    INSERT INTO votes (poll_id, option_id, cookie_id, ip_address)
    VALUES (?, ?, ?, ?)
  `);

  const updateCount = db.prepare(`
    UPDATE options SET vote_count = vote_count + 1
    WHERE id = ?
  `);

  // Again using a transaction for safety
  const runTransaction = db.transaction(() => {
    insertVote.run(pollId, optionId, cookieId, ipAddress);
    updateCount.run(optionId);
  });

  runTransaction();
}

// --- Get updated vote counts for a poll ---
// Used after voting to send fresh data to all users
function getVoteCounts(pollId) {
  return db.prepare(`
    SELECT id, option_text, vote_count
    FROM options
    WHERE poll_id = ?
  `).all(pollId);
}

// ============================================
// EXPORT everything routes.js needs
// ============================================
module.exports = {
  createPoll,
  getPoll,
  findExistingVote,
  castVote,
  getVoteCounts
};
