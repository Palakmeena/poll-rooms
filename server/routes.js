// ============================================
// routes.js — All API Routes
// ============================================

const express = require('express');
const router = express.Router();
const crypto = require('crypto'); // Built into Node.js — no install needed

// Import all our database functions from database.js
const {
  createPoll,
  getPoll,
  findExistingVote,
  castVote,
  getVoteCounts
} = require('./database');

// ============================================
// HELPER FUNCTION — Generate a unique Poll ID
// ============================================
// Creates a random 8-character string like "a3f9b2c1"
// This becomes the poll's shareable ID in the URL
function generatePollId() {
  return crypto.randomBytes(4).toString('hex');
}

// ============================================
// HELPER FUNCTION — Get the real IP address
// ============================================
// Gets the user's IP address from the request
// Works both locally and when deployed
function getIpAddress(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown'
  );
}

// ============================================
// ROUTE 1 — POST /api/polls
// Creates a brand new poll
// ============================================
router.post('/polls', (req, res) => {
  try {
    // --- Step 1: Get data sent from the frontend ---
    const { question, options } = req.body;

    // --- Step 2: Validate the data ---
    // Make sure a question was provided
    if (!question || question.trim() === '') {
      return res.status(400).json({
        error: 'A question is required.'
      });
    }

    // Make sure options is an array
    if (!Array.isArray(options)) {
      return res.status(400).json({
        error: 'Options must be an array.'
      });
    }

    // Filter out any empty options the user left blank
    const cleanOptions = options
      .map(opt => opt.trim())
      .filter(opt => opt !== '');

    // Make sure at least 2 valid options were provided
    if (cleanOptions.length < 2) {
      return res.status(400).json({
        error: 'At least 2 options are required.'
      });
    }

    // Make sure no more than 10 options (reasonable limit)
    if (cleanOptions.length > 10) {
      return res.status(400).json({
        error: 'Maximum 10 options allowed.'
      });
    }

    // --- Step 3: Generate a unique ID for this poll ---
    const pollId = generatePollId();

    // --- Step 4: Save to database ---
    createPoll(pollId, question.trim(), cleanOptions);

    // --- Step 5: Send back the new poll's ID ---
    res.status(201).json({
      success: true,
      pollId: pollId,
      message: 'Poll created successfully!'
    });

  } catch (error) {
    console.error('Error creating poll:', error);
    res.status(500).json({
      error: 'Something went wrong creating the poll.'
    });
  }
});

// ============================================
// ROUTE 2 — GET /api/polls/:id
// Gets a single poll with all its options
// ============================================
router.get('/polls/:id', (req, res) => {
  try {
    // --- Step 1: Get the poll ID from the URL ---
    // For example: /api/polls/a3f9b2c1
    // req.params.id = "a3f9b2c1"
    const pollId = req.params.id;

    // --- Step 2: Look up the poll in the database ---
    const poll = getPoll(pollId);

    // --- Step 3: If poll doesn't exist, return 404 ---
    if (!poll) {
      return res.status(404).json({
        error: 'Poll not found.'
      });
    }

    // --- Step 4: Check if THIS user already voted ---
    // Get their cookie ID (we set this when they vote)
    const cookieId = req.cookies.voterId || null;
    const ipAddress = getIpAddress(req);

    let hasVoted = false;
    let votedOptionId = null;

    if (cookieId) {
      const existingVote = findExistingVote(pollId, cookieId, ipAddress);
      if (existingVote) {
        hasVoted = true;
        votedOptionId = existingVote.option_id;
      }
    }

    // --- Step 5: Send back the poll data ---
    res.json({
      success: true,
      poll: poll,
      hasVoted: hasVoted,
      votedOptionId: votedOptionId
    });

  } catch (error) {
    console.error('Error fetching poll:', error);
    res.status(500).json({
      error: 'Something went wrong fetching the poll.'
    });
  }
});

// ============================================
// ROUTE 3 — POST /api/polls/:id/vote
// Casts a vote on a specific option
// ============================================
router.post('/polls/:id/vote', (req, res) => {
  try {
    // --- Step 1: Get poll ID from URL and option from body ---
    const pollId = req.params.id;
    const { optionId } = req.body;

    // --- Step 2: Validate inputs ---
    if (!optionId) {
      return res.status(400).json({
        error: 'Please select an option to vote for.'
      });
    }

    // --- Step 3: Check the poll exists ---
    const poll = getPoll(pollId);
    if (!poll) {
      return res.status(404).json({
        error: 'Poll not found.'
      });
    }

    // --- Step 4: Get or create the voter's cookie ID ---
    // This is the FIRST fairness mechanism (cookie)
    let cookieId = req.cookies.voterId;

    if (!cookieId) {
      // Generate a new unique ID for this voter
      cookieId = crypto.randomBytes(16).toString('hex');
    }

    // --- Step 5: Get the voter's IP address ---
    // This is the SECOND fairness mechanism (IP address)
    const ipAddress = getIpAddress(req);

    // --- Step 6: Check if they already voted ---
    const existingVote = findExistingVote(pollId, cookieId, ipAddress);

    if (existingVote) {
      return res.status(403).json({
        error: 'You have already voted on this poll.',
        hasVoted: true,
        votedOptionId: existingVote.option_id
      });
    }

    // --- Step 7: Validate the option belongs to this poll ---
    const validOption = poll.options.find(
      opt => opt.id === parseInt(optionId)
    );

    if (!validOption) {
      return res.status(400).json({
        error: 'Invalid option selected.'
      });
    }

    // --- Step 8: Save the vote to the database ---
    castVote(pollId, parseInt(optionId), cookieId, ipAddress);

    // --- Step 9: Set the cookie on the user's browser ---
    // httpOnly: true = JavaScript can't read it (more secure)
    // maxAge: 1 year in milliseconds
    res.cookie('voterId', cookieId, {
      httpOnly: true,
      maxAge: 365 * 24 * 60 * 60 * 1000,
      sameSite: 'lax'
    });

    // --- Step 10: Get fresh vote counts to send back ---
    const updatedCounts = getVoteCounts(pollId);

    // --- Step 11: Broadcast updated counts to ALL users in this poll room ---
    // This is the real-time magic — everyone sees the update instantly!
    const io = req.app.get('io');
    io.to(pollId).emit('vote-updated', {
      pollId: pollId,
      updatedCounts: updatedCounts
    });

    // --- Step 12: Send success response to the voter ---
    res.json({
      success: true,
      message: 'Vote cast successfully!',
      votedOptionId: parseInt(optionId),
      updatedCounts: updatedCounts
    });

  } catch (error) {
    console.error('Error casting vote:', error);
    res.status(500).json({
      error: 'Something went wrong casting your vote.'
    });
  }
});

// ============================================
// Export the router so index.js can use it
// ============================================
module.exports = router;