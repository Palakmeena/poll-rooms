// ============================================
// main.js — Home Page Logic (Create a Poll)
// ============================================

// --- Wait for the page to fully load ---
document.addEventListener('DOMContentLoaded', () => {

  // --- Grab references to all the HTML elements we need ---
  const questionInput    = document.getElementById('question');
  const optionsContainer = document.getElementById('options-container');
  const addOptionBtn     = document.getElementById('add-option-btn');
  const createBtn        = document.getElementById('create-btn');
  const messageDiv       = document.getElementById('message');
  const formSection      = document.getElementById('form-section');
  const shareBox         = document.getElementById('share-box');
  const shareLinkInput   = document.getElementById('share-link');
  const copyBtn          = document.getElementById('copy-btn');
  const copyFeedback     = document.getElementById('copy-feedback');
  const goToPollBtn      = document.getElementById('go-to-poll-btn');

  // ============================================
  // STEP 1 — Build the initial two option inputs
  // ============================================
  // We always start with 2 options (minimum required)
  addOptionInput('Option 1');
  addOptionInput('Option 2');

  // ============================================
  // HELPER — Add a new option input row
  // ============================================
  function addOptionInput(placeholder) {
    // Count how many options already exist
    const count = optionsContainer.children.length + 1;

    // Create a new row div
    const row = document.createElement('div');
    row.className = 'option-row';

    // Create the text input
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = placeholder || `Option ${count}`;
    input.maxLength = 100;
    input.className = 'option-input';

    // Create the remove button (×)
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-option-btn';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove this option';

    // When remove is clicked — remove this row
    // But only if there are more than 2 options
    removeBtn.addEventListener('click', () => {
      const allRows = optionsContainer.querySelectorAll('.option-row');
      if (allRows.length <= 2) {
        showMessage('You need at least 2 options.', 'error');
        return;
      }
      row.remove();
    });

    // Put input and button inside the row
    row.appendChild(input);
    row.appendChild(removeBtn);

    // Add the row to the container
    optionsContainer.appendChild(row);
  }

  // ============================================
  // EVENT — Add Option Button clicked
  // ============================================
  addOptionBtn.addEventListener('click', () => {
    const count = optionsContainer.children.length;

    // Max 10 options
    if (count >= 10) {
      showMessage('Maximum 10 options allowed.', 'error');
      return;
    }

    addOptionInput();
    clearMessage();
  });

  // ============================================
  // EVENT — Create Poll Button clicked
  // ============================================
  createBtn.addEventListener('click', async () => {

    // --- Get the question ---
    const question = questionInput.value.trim();

    // --- Get all option values ---
    const optionInputs = optionsContainer.querySelectorAll('.option-input');
    const options = Array.from(optionInputs)
      .map(input => input.value.trim())
      .filter(val => val !== '');

    // --- Validate on the frontend first ---
    if (!question) {
      showMessage('Please enter a question.', 'error');
      questionInput.focus();
      return;
    }

    if (options.length < 2) {
      showMessage('Please fill in at least 2 options.', 'error');
      return;
    }

    // --- Disable button to prevent double submit ---
    createBtn.disabled = true;
    createBtn.textContent = 'Creating...';
    clearMessage();

    try {
      // --- Send POST request to our API ---
      const response = await fetch('/api/polls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ question, options })
      });

      const data = await response.json();

      if (!response.ok) {
        // Server returned an error
        showMessage(data.error || 'Something went wrong.', 'error');
        createBtn.disabled = false;
        createBtn.textContent = '🚀 Create Poll';
        return;
      }

      // --- Success! Show the share box ---
      const pollUrl = `${window.location.origin}/poll.html?id=${data.pollId}`;

      shareLinkInput.value = pollUrl;
      goToPollBtn.href = pollUrl;

      // Hide the form, show the share box
      formSection.style.display = 'none';
      shareBox.classList.add('visible');

    } catch (error) {
      console.error('Error creating poll:', error);
      showMessage('Network error. Is the server running?', 'error');
      createBtn.disabled = false;
      createBtn.textContent = '🚀 Create Poll';
    }
  });

  // ============================================
  // EVENT — Copy Link Button clicked
  // ============================================
  copyBtn.addEventListener('click', () => {
    shareLinkInput.select();

    // Use modern clipboard API
    navigator.clipboard.writeText(shareLinkInput.value)
      .then(() => {
        copyFeedback.textContent = '✅ Link copied to clipboard!';
        setTimeout(() => {
          copyFeedback.textContent = '';
        }, 3000);
      })
      .catch(() => {
        // Fallback for older browsers
        document.execCommand('copy');
        copyFeedback.textContent = '✅ Link copied!';
      });
  });

  // ============================================
  // HELPER — Show a message (error or success)
  // ============================================
  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
  }

  function clearMessage() {
    messageDiv.textContent = '';
    messageDiv.className = 'message';
  }

});