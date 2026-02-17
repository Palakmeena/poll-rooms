// ============================================
// poll.js — Poll Voting Page + Real-Time Logic
// ============================================

// --- State variables ---
// These hold the current state of the page
let currentPoll    = null;  // The full poll object from the API
let selectedOption = null;  // The option ID the user has clicked
let hasVoted       = false; // Whether this user has already voted
let votedOptionId  = null;  // Which option they voted for

// --- Grab the poll ID from the URL ---
// URL looks like: /poll.html?id=a3f9b2c1
// URLSearchParams helps us read the ?id= part
const urlParams = new URLSearchParams(window.location.search);
const pollId = urlParams.get('id');

// --- Grab HTML elements ---
const loadingState   = document.getElementById('loading-state');
const notFoundState  = document.getElementById('not-found-state');
const pollContent    = document.getElementById('poll-content');
const pollQuestion   = document.getElementById('poll-question');
const pollMeta       = document.getElementById('poll-meta');
const optionsList    = document.getElementById('options-list');
const voteBtn        = document.getElementById('vote-btn');
const votedBanner    = document.getElementById('voted-banner');
const voteMessage    = document.getElementById('vote-message');
const totalVotes     = document.getElementById('total-votes-count');

// ============================================
// STEP 1 — If no poll ID in URL, show error
// ============================================
if (!pollId) {
  showState('not-found');
} else {
  // Load the poll from the API
  loadPoll();
  // Connect to Socket.IO for real-time updates
  connectSocket();
}

// ============================================
// FUNCTION — Load poll data from the API
// ============================================
async function loadPoll() {
  try {
    const response = await fetch(`/api/polls/${pollId}`);
    const data = await response.json();

    if (!response.ok || !data.success) {
      showState('not-found');
      return;
    }

    // Store poll data in our state variables
    currentPoll   = data.poll;
    hasVoted      = data.hasVoted;
    votedOptionId = data.votedOptionId;

    // Update the page title
    document.title = `${currentPoll.question} — Poll Rooms`;

    // Render the poll on the page
    renderPoll();
    showState('poll');

  } catch (error) {
    console.error('Error loading poll:', error);
    showState('not-found');
  }
}

// ============================================
// FUNCTION — Render the poll to the DOM
// ============================================
function renderPoll() {
  // Set question text
  pollQuestion.textContent = currentPoll.question;

  // Set meta info (creation date)
  const date = new Date(currentPoll.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  pollMeta.textContent = `Created on ${date}`;

  // Render the options
  renderOptions();

  // If user already voted — show results view
  if (hasVoted) {
    showVotedState();
  }
}

// ============================================
// FUNCTION — Render (or re-render) options list
// ============================================
function renderOptions() {
  // Calculate total votes across all options
  const total = currentPoll.options.reduce(
    (sum, opt) => sum + opt.vote_count, 0
  );

  // Update the total counter at the bottom
  totalVotes.textContent = total;

  // Clear the current list
  optionsList.innerHTML = '';

  // Build each option element
  currentPoll.options.forEach(option => {
    // Calculate percentage
    const percent = total > 0
      ? Math.round((option.vote_count / total) * 100)
      : 0;

    // Is this the option this user voted for?
    const isVotedFor = hasVoted && option.id === votedOptionId;

    // Is this the currently selected (but not yet voted) option?
    const isSelected = !hasVoted && option.id === selectedOption;

    // Create the option element
    const item = document.createElement('div');
    item.className = `option-item${isSelected ? ' selected' : ''}${isVotedFor ? ' voted-for' : ''}`;
    item.dataset.optionId = option.id;

    item.innerHTML = `
      <div class="option-bar" style="width: ${hasVoted ? percent : 0}%"></div>
      <div class="option-content">
        <div class="option-label">
          <span class="checkmark">✓</span>
          ${escapeHtml(option.option_text)}
        </div>
        <div class="option-stats">
          ${hasVoted ? `
            <span class="vote-count">${option.vote_count}</span>
            <span class="vote-percent">${percent}%</span>
          ` : ''}
        </div>
      </div>
    `;

    // If user hasn't voted — clicking an option selects it
    if (!hasVoted) {
      item.addEventListener('click', () => selectOption(option.id));
    }

    optionsList.appendChild(item);
  });
}

// ============================================
// FUNCTION — Select an option (before voting)
// ============================================
function selectOption(optionId) {
  selectedOption = optionId;

  // Update visual selection on all items
  document.querySelectorAll('.option-item').forEach(item => {
    if (parseInt(item.dataset.optionId) === optionId) {
      item.classList.add('selected');
    } else {
      item.classList.remove('selected');
    }
  });

  // Enable the vote button now that an option is selected
  voteBtn.disabled = false;
  voteBtn.textContent = 'Cast Your Vote';
}

// ============================================
// FUNCTION — Show the voted state UI
// ============================================
function showVotedState() {
  // Hide the vote button
  voteBtn.style.display = 'none';

  // Show the "already voted" banner
  votedBanner.classList.add('visible');

  // Re-render options to show progress bars + percentages
  renderOptions();
}

// ============================================
// EVENT — Vote Button clicked
// ============================================
voteBtn.addEventListener('click', async () => {
  if (!selectedOption) return;

  // Disable button to prevent double submit
  voteBtn.disabled = true;
  voteBtn.textContent = 'Submitting...';
  clearVoteMessage();

  try {
    const response = await fetch(`/api/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId: selectedOption })
    });

    const data = await response.json();

    if (!response.ok) {
      // Handle already voted case
      if (data.hasVoted) {
        hasVoted = true;
        votedOptionId = data.votedOptionId;
        showVotedState();
        return;
      }
      showVoteMessage(data.error || 'Something went wrong.', 'error');
      voteBtn.disabled = false;
      voteBtn.textContent = 'Cast Your Vote';
      return;
    }

    // --- Vote was successful ---
    hasVoted = true;
    votedOptionId = data.votedOptionId;

    // Update our local vote counts with the fresh data
    updateLocalCounts(data.updatedCounts);

    // Show the voted state
    showVotedState();

  } catch (error) {
    console.error('Error voting:', error);
    showVoteMessage('Network error. Please try again.', 'error');
    voteBtn.disabled = false;
    voteBtn.textContent = 'Cast Your Vote';
  }
});

// ============================================
// FUNCTION — Connect to Socket.IO
// ============================================
function connectSocket() {
  // Connect to the server
  // No URL needed — it connects to the same server
  const socket = io();

  // When connected — join this poll's room
  socket.on('connect', () => {
    console.log('Connected to real-time server!');
    socket.emit('join-poll', pollId);
  });

  // When someone else votes — update the counts live!
  socket.on('vote-updated', (data) => {
    console.log('Real-time update received:', data);

    if (data.pollId === pollId) {
      updateLocalCounts(data.updatedCounts);
      // If user has already voted, re-render with new counts
      if (hasVoted) {
        renderOptions();
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from real-time server');
  });
}

// ============================================
// FUNCTION — Update vote counts in our local data
// ============================================
function updateLocalCounts(updatedCounts) {
  if (!currentPoll) return;

  // Match each updated count to our local options
  updatedCounts.forEach(updated => {
    const option = currentPoll.options.find(opt => opt.id === updated.id);
    if (option) {
      option.vote_count = updated.vote_count;
    }
  });
}

// ============================================
// HELPER — Show/hide page states
// ============================================
function showState(state) {
  loadingState.style.display  = 'none';
  notFoundState.style.display = 'none';
  pollContent.style.display   = 'none';

  if (state === 'loading')   loadingState.style.display  = 'block';
  if (state === 'not-found') notFoundState.style.display = 'block';
  if (state === 'poll')      pollContent.style.display   = 'block';
}

// ============================================
// HELPER — Show vote error/success message
// ============================================
function showVoteMessage(text, type) {
  voteMessage.textContent = text;
  voteMessage.className = `message ${type}`;
}

function clearVoteMessage() {
  voteMessage.textContent = '';
  voteMessage.className = 'message';
}

// ============================================
// HELPER — Escape HTML to prevent XSS attacks
// ============================================
// This prevents malicious code in poll options
// from running in the browser
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}
