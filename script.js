(function () {
  const coin = document.getElementById('coin');
  const flipBtn = document.getElementById('flipBtn');
  const resetBtn = document.getElementById('resetBtn');
  const statusEl = document.getElementById('status');
  const guessButtons = Array.from(document.querySelectorAll('.guess-btn'));

  const statTotal = document.getElementById('statTotal');
  const statHeads = document.getElementById('statHeads');
  const statTails = document.getElementById('statTails');
  const statWins = document.getElementById('statWins');
  const statLosses = document.getElementById('statLosses');
  const statRate = document.getElementById('statRate');

  const STORAGE_KEY = 'coin_game_stats_v1';

  let currentRotation = 0; // in degrees
  let selectedGuess = 'heads';
  let isFlipping = false;

  const stats = loadStats();
  renderStats();
  updateGuessUI();

  // Event listeners
  guessButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      selectedGuess = btn.dataset.guess === 'tails' ? 'tails' : 'heads';
      updateGuessUI();
    });
  });

  flipBtn.addEventListener('click', flip);
  resetBtn.addEventListener('click', resetStats);

  // Keyboard shortcuts: Space = flip, 1=heads, 2=tails
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      flip();
    } else if (e.key === '1') {
      selectedGuess = 'heads';
      updateGuessUI();
    } else if (e.key === '2') {
      selectedGuess = 'tails';
      updateGuessUI();
    }
  });

  function flip() {
    if (isFlipping) return;
    isFlipping = true;
    flipBtn.disabled = true;
    statusEl.textContent = 'Flipping…';

    // Random result
    const result = Math.random() < 0.5 ? 'heads' : 'tails';

    // Determine how many rotations to add so the animation is dynamic
    const extraSpins = 4 + Math.floor(Math.random() * 3); // 4–6 spins
    const targetOffset = result === 'heads' ? 0 : 180; // face orientation
    currentRotation += extraSpins * 360 + targetOffset - (currentRotation % 180);

    // Trigger animation
    requestAnimationFrame(() => {
      coin.style.transform = `rotateY(${currentRotation}deg)`;
    });

    // After transition ends, update state
    const onDone = () => {
      coin.removeEventListener('transitionend', onDone);

      // Update stats
      if (result === 'heads') stats.heads += 1; else stats.tails += 1;
      const won = result === selectedGuess;
      if (won) stats.wins += 1; else stats.losses += 1;
      saveStats();
      renderStats();

      // Status message
      statusEl.innerHTML = `You picked <strong>${capitalize(selectedGuess)}</strong>. Result: <strong>${capitalize(result)}</strong>. ${won ? 'You win 🎉' : 'You lose 😅'}`;

      isFlipping = false;
      flipBtn.disabled = false;
    };

    coin.addEventListener('transitionend', onDone);
  }

  function resetStats() {
    stats.heads = 0; stats.tails = 0; stats.wins = 0; stats.losses = 0;
    saveStats();
    renderStats();
    statusEl.textContent = 'Statistics reset. Make a guess and flip!';
  }

  function updateGuessUI() {
    guessButtons.forEach(b => {
      const isSelected = b.dataset.guess === selectedGuess;
      b.classList.toggle('selected', isSelected);
      b.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  }

  function renderStats() {
    const total = stats.heads + stats.tails;
    statTotal.textContent = String(total);
    statHeads.textContent = String(stats.heads);
    statTails.textContent = String(stats.tails);
    statWins.textContent = String(stats.wins);
    statLosses.textContent = String(stats.losses);
    const rate = total > 0 ? Math.round((stats.wins / (stats.wins + stats.losses)) * 100) : 0;
    statRate.textContent = `${rate}%`;
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const initial = raw ? JSON.parse(raw) : null;
      if (initial && typeof initial === 'object') {
        return {
          heads: Number(initial.heads) || 0,
          tails: Number(initial.tails) || 0,
          wins: Number(initial.wins) || 0,
          losses: Number(initial.losses) || 0,
        };
      }
    } catch (_) {}
    return { heads: 0, tails: 0, wins: 0, losses: 0 };
  }

  function saveStats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch (_) {}
  }

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
})();


