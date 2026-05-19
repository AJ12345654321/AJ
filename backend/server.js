const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// ─── In-memory rooms ─────────────────────────────────────────────────────────
// Map<roomCode, { host, players, questions, gameStarted, gameEnded, difficulty, createdAt }>
const rooms = new Map();

// ─── Shop items ──────────────────────────────────────────────────────────────
const SHOP_ITEMS = {
  'multiplier-2': { name: '×2 Multiplikator', cost: 500, emoji: '⚡', description: 'Verdiene doppelt', multiplier: 2 },
  'multiplier-3': { name: '×3 Multiplikator', cost: 2500, emoji: '🔥', description: 'Verdiene dreifach', multiplier: 3 },
  'multiplier-5': { name: '×5 Multiplikator', cost: 8000, emoji: '💫', description: 'Verdiene 5× so viel', multiplier: 5 },
  'streak-saver': { name: 'Streak-Schutz', cost: 750, emoji: '🛡️', description: 'Schützt deinen Streak einmal', consumable: true },
  'shield':       { name: 'Verlust-Schutz', cost: 1200, emoji: '🔰', description: 'Verhindert Verlust einmal', consumable: true },
};

// ─── Math helpers ─────────────────────────────────────────────────────────────
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b) { return (a * b) / gcd(a, b); }

function generateWrongOptions(correct, count = 3) {
  const wrong = new Set();
  const attempts = 100;
  let i = 0;
  while (wrong.size < count && i < attempts) {
    i++;
    let delta;
    const r = Math.random();
    if (r < 0.33) {
      delta = randomInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
    } else if (r < 0.66) {
      // Common mistakes: swap digits, off by small multiples
      delta = randomInt(6, 15) * (Math.random() < 0.5 ? 1 : -1);
    } else {
      // Plausible but different
      const factor = [0.9, 1.1, 0.8, 1.2][Math.floor(Math.random() * 4)];
      delta = Math.round(correct * factor) - correct;
    }
    const candidate = correct + delta;
    if (candidate !== correct && candidate >= 0 && !wrong.has(candidate)) {
      wrong.add(candidate);
    }
  }
  // Fill remaining if needed
  let fill = 1;
  while (wrong.size < count) {
    if (correct + fill !== correct && !wrong.has(correct + fill)) wrong.add(correct + fill);
    fill++;
    if (fill > 500) break;
  }
  return Array.from(wrong).slice(0, count);
}

function generateFractionWrongOptions(correctDisplay, correctVal) {
  const options = [];
  const dens = [2, 3, 4, 5, 6, 8, 10];
  const attempts = 60;
  let i = 0;
  while (options.length < 3 && i < attempts) {
    i++;
    const num = randomInt(1, 10);
    const den = dens[Math.floor(Math.random() * dens.length)];
    const val = num / den;
    if (Math.abs(val - correctVal) > 0.001) {
      const g = gcd(num, den);
      const sn = num / g; const sd = den / g;
      const display = sd === 1 ? `${sn}` : `${sn}/${sd}`;
      if (display !== correctDisplay && !options.includes(display)) {
        options.push(display);
      }
    }
  }
  while (options.length < 3) {
    options.push(`${options.length + 2}/${options.length + 3}`);
  }
  return options;
}

function generateQuestion(difficulty) {
  let allowedOps, range;
  if (difficulty === 'easy')        { allowedOps = ['+', '-'];            range = { min: 1, max: 10 }; }
  else if (difficulty === 'medium') { allowedOps = ['+', '-', '*'];       range = { min: 1, max: 50 }; }
  else                              { allowedOps = ['+', '-', '*', '/'];  range = { min: 1, max: 100 }; }

  const op = allowedOps[Math.floor(Math.random() * allowedOps.length)];
  let a, b, answer, questionText;

  switch (op) {
    case '+':
      a = randomInt(range.min, range.max);
      b = randomInt(range.min, range.max);
      answer = a + b;
      questionText = `${a} + ${b}`;
      break;
    case '-':
      a = randomInt(range.min, range.max);
      b = randomInt(range.min, a);
      answer = a - b;
      questionText = `${a} − ${b}`;
      break;
    case '*':
      a = randomInt(1, difficulty === 'hard' ? 20 : 12);
      b = randomInt(1, difficulty === 'hard' ? 20 : 12);
      answer = a * b;
      questionText = `${a} × ${b}`;
      break;
    case '/': {
      const useFraction = difficulty === 'hard' && Math.random() < 0.3;
      if (useFraction) {
        const dens = [2, 3, 4, 5, 6, 8, 10];
        const d1 = dens[Math.floor(Math.random() * dens.length)];
        const d2 = dens[Math.floor(Math.random() * dens.length)];
        const n1 = randomInt(1, d1 - 1);
        const n2 = randomInt(1, d2 - 1);
        const l = lcm(d1, d2);
        const num = (n1 * (l / d1)) + (n2 * (l / d2));
        const g = gcd(num, l);
        const sn = num / g; const sd = l / g;
        const answerVal = sd === 1 ? sn : parseFloat((sn / sd).toFixed(4));
        const correctDisplay = sd === 1 ? `${sn}` : `${sn}/${sd}`;
        const wrongDisplays = generateFractionWrongOptions(correctDisplay, answerVal);
        const allOptions = [correctDisplay, ...wrongDisplays];
        // Shuffle
        for (let idx = allOptions.length - 1; idx > 0; idx--) {
          const j = Math.floor(Math.random() * (idx + 1));
          [allOptions[idx], allOptions[j]] = [allOptions[j], allOptions[idx]];
        }
        const correctIndex = allOptions.indexOf(correctDisplay);
        return { question: `${n1}/${d1} + ${n2}/${d2} = ?`, options: allOptions, correctIndex, isFraction: true };
      } else {
        b = randomInt(1, difficulty === 'hard' ? 20 : 12);
        a = b * randomInt(1, 10);
        answer = a / b;
        questionText = `${a} ÷ ${b}`;
      }
      break;
    }
    default:
      a = randomInt(1, 10); b = randomInt(1, 10);
      answer = a + b; questionText = `${a} + ${b}`;
  }

  const wrongAnswers = generateWrongOptions(answer);
  const correctDisplay = String(answer);
  const allOptions = [correctDisplay, ...wrongAnswers.map(String)];
  // Shuffle
  for (let idx = allOptions.length - 1; idx > 0; idx--) {
    const j = Math.floor(Math.random() * (idx + 1));
    [allOptions[idx], allOptions[j]] = [allOptions[j], allOptions[idx]];
  }
  const correctIndex = allOptions.indexOf(correctDisplay);
  return { question: `${questionText} = ?`, options: allOptions, correctIndex, isFraction: false };
}

// ─── Room Code Generator ──────────────────────────────────────────────────────
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function createPlayerState(name) {
  return {
    name,
    coins: 0,
    multiplier: 1,
    streak: 0,
    maxStreak: 0,
    streakSaverCount: 0,
    shieldActive: false,
    correctCount: 0,
    wrongCount: 0,
    currentQuestionIndex: 0,
  };
}

function getLeaderboard(room) {
  const entries = [];
  room.players.forEach((player, socketId) => {
    entries.push({
      socketId,
      name: player.name,
      coins: player.coins,
      multiplier: player.multiplier,
      streak: player.streak,
      correctCount: player.correctCount,
      maxStreak: player.maxStreak,
    });
  });
  entries.sort((a, b) => b.coins - a.coins);
  return entries;
}

function broadcastLeaderboard(roomCode, room) {
  const leaderboard = getLeaderboard(room);
  io.to(roomCode).emit('leaderboard-update', { leaderboard });
}

// ─── Anthropic client ────────────────────────────────────────────────────────
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── HTTP Routes ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', rooms: rooms.size });
});

app.post('/api/hint', async (req, res) => {
  try {
    const { question, wrongAnswer, correctAnswer, difficulty } = req.body;

    if (!question || correctAnswer === undefined) {
      return res.status(400).json({ error: 'question and correctAnswer are required' });
    }

    const systemText = 'Du bist ein freundlicher Mathe-Lernassistent. Erkläre kurz und klar auf Deutsch, warum eine Antwort falsch ist und wie man zur richtigen Antwort kommt. Halte dich unter 3 Sätzen.';
    const userText = `Die Aufgabe lautet: ${question}\nDie gewählte Antwort war: ${wrongAnswer}\nDie richtige Antwort ist: ${correctAnswer}\n\nBitte erkläre kurz, warum die Antwort falsch war und wie man es richtig löst.`;

    // Build content blocks — never include empty text blocks
    const systemBlocks = systemText.trim()
      ? [{ type: 'text', text: systemText.trim() }]
      : [];

    const userBlocks = userText.trim()
      ? [{ type: 'text', text: userText.trim() }]
      : [];

    if (!userBlocks.length) {
      return res.status(400).json({ error: 'Cannot generate hint for empty question.' });
    }

    const messages = [{ role: 'user', content: userBlocks }];

    const requestParams = { model: 'claude-opus-4-7', max_tokens: 256, messages };
    if (systemBlocks.length) requestParams.system = systemBlocks;

    const response = await anthropic.messages.create(requestParams);

    const hintText = response.content
      .filter(b => b.type === 'text' && b.text && b.text.trim())
      .map(b => b.text)
      .join('\n');

    res.json({ hint: hintText });
  } catch (err) {
    console.error('hint error:', err);
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Fehler beim Generieren des Hinweises.' });
  }
});

// ─── Socket.io Events ─────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[+] Client connected: ${socket.id}`);

  // ── Create Game ──────────────────────────────────────────────────────────
  socket.on('create-game', ({ playerName, difficulty }, callback) => {
    try {
      if (!playerName || typeof playerName !== 'string') {
        return callback({ error: 'Ungültiger Spielername.' });
      }
      const diff = ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium';

      let roomCode;
      do { roomCode = generateRoomCode(); } while (rooms.has(roomCode));

      // Pre-generate 60 questions
      const questions = Array.from({ length: 60 }, () => generateQuestion(diff));

      const room = {
        host: { id: socket.id, name: playerName.trim().slice(0, 20) },
        players: new Map(),
        questions,
        gameStarted: false,
        gameEnded: false,
        difficulty: diff,
        createdAt: new Date(),
      };

      rooms.set(roomCode, room);
      socket.join(roomCode);
      socket.data.roomCode = roomCode;
      socket.data.playerName = playerName.trim();
      socket.data.isHost = true;

      console.log(`[Room] Created: ${roomCode} by ${playerName} (${diff})`);
      callback({ roomCode, playerId: socket.id });
    } catch (err) {
      console.error('create-game error:', err);
      callback({ error: 'Interner Fehler.' });
    }
  });

  // ── Join Game ─────────────────────────────────────────────────────────────
  socket.on('join-game', ({ roomCode, playerName }, callback) => {
    try {
      if (!playerName || !roomCode) {
        return callback({ success: false, error: 'Spielername und Raumcode erforderlich.' });
      }

      const code = roomCode.toUpperCase().trim();
      const room = rooms.get(code);
      if (!room) return callback({ success: false, error: 'Raum nicht gefunden.' });
      if (room.gameStarted) return callback({ success: false, error: 'Spiel läuft bereits.' });
      if (room.players.size >= 30) return callback({ success: false, error: 'Raum ist voll (max. 30).' });

      const trimmedName = playerName.trim().slice(0, 20);
      room.players.set(socket.id, createPlayerState(trimmedName));

      socket.join(code);
      socket.data.roomCode = code;
      socket.data.playerName = trimmedName;
      socket.data.isHost = false;

      const playersList = Array.from(room.players.entries()).map(([id, p]) => ({ id, name: p.name }));

      // Notify others in waiting room
      socket.to(code).emit('player-joined', { players: playersList });

      console.log(`[Room] ${code}: ${trimmedName} joined (${room.players.size} players)`);
      callback({ success: true, players: playersList });
    } catch (err) {
      console.error('join-game error:', err);
      callback({ success: false, error: 'Interner Fehler.' });
    }
  });

  // ── Start Game ────────────────────────────────────────────────────────────
  socket.on('start-game', ({ roomCode }) => {
    try {
      const room = rooms.get(roomCode);
      if (!room) return;
      if (room.host.id !== socket.id) return;
      if (room.gameStarted) return;
      if (room.players.size < 1) return;

      room.gameStarted = true;

      // Send each player their first question
      room.players.forEach((player, socketId) => {
        const q = room.questions[player.currentQuestionIndex];
        io.to(socketId).emit('game-started', {
          question: q,
          questionIndex: player.currentQuestionIndex,
        });
      });

      // Notify host
      io.to(room.host.id).emit('game-started', { isHost: true });

      broadcastLeaderboard(roomCode, room);
      console.log(`[Room] ${roomCode}: game started with ${room.players.size} players`);
    } catch (err) {
      console.error('start-game error:', err);
    }
  });

  // ── Submit Answer ─────────────────────────────────────────────────────────
  socket.on('submit-answer', ({ roomCode, questionIndex, optionIndex }, callback) => {
    try {
      const room = rooms.get(roomCode);
      if (!room || !room.gameStarted || room.gameEnded) return;

      const player = room.players.get(socket.id);
      if (!player) return;

      if (questionIndex !== player.currentQuestionIndex) return;

      const q = room.questions[questionIndex];
      const isCorrect = optionIndex === q.correctIndex;

      let coinsChange = 0;

      if (isCorrect) {
        // Base earn: 100 × multiplier
        let earned = 100 * player.multiplier;
        player.streak += 1;
        if (player.streak > player.maxStreak) player.maxStreak = player.streak;
        player.correctCount += 1;

        // Streak bonus
        if (player.streak >= 7) {
          earned = Math.floor(earned * 2); // +100%
        } else if (player.streak >= 3) {
          earned = Math.floor(earned * 1.5); // +50%
        }

        player.coins += earned;
        coinsChange = earned;
      } else {
        // Wrong: streak reset (possibly saved), lose 5% coins
        if (player.streakSaverCount > 0) {
          player.streakSaverCount -= 1;
          // Streak not reset
        } else {
          player.streak = 0;
        }
        player.wrongCount += 1;

        if (player.shieldActive) {
          player.shieldActive = false;
          coinsChange = 0;
        } else {
          const loss = Math.floor(player.coins * 0.05);
          player.coins = Math.max(0, player.coins - loss);
          coinsChange = -loss;
        }
      }

      // Advance to next question
      player.currentQuestionIndex += 1;
      if (player.currentQuestionIndex >= room.questions.length) {
        // Re-generate more questions
        room.questions.push(...Array.from({ length: 20 }, () => generateQuestion(room.difficulty)));
      }

      const nextQ = room.questions[player.currentQuestionIndex];

      socket.emit('answer-result', {
        correct: isCorrect,
        coinsChange,
        newCoins: player.coins,
        newStreak: player.streak,
        newMultiplier: player.multiplier,
        nextQuestion: {
          question: nextQ,
          questionIndex: player.currentQuestionIndex,
        },
      });

      broadcastLeaderboard(roomCode, room);

      if (callback) callback({ ok: true });
    } catch (err) {
      console.error('submit-answer error:', err);
    }
  });

  // ── Buy Item ──────────────────────────────────────────────────────────────
  socket.on('buy-item', ({ roomCode, itemId }) => {
    try {
      const room = rooms.get(roomCode);
      if (!room || !room.gameStarted || room.gameEnded) return;

      const player = room.players.get(socket.id);
      if (!player) return;

      const item = SHOP_ITEMS[itemId];
      if (!item) {
        return socket.emit('item-error', { error: 'Unbekannter Artikel.' });
      }

      if (player.coins < item.cost) {
        return socket.emit('item-error', { error: 'Nicht genug Münzen.' });
      }

      // Multiplier items: only upgrade, not downgrade
      if (item.multiplier) {
        if (item.multiplier <= player.multiplier) {
          return socket.emit('item-error', { error: 'Du hast bereits diesen oder einen besseren Multiplikator.' });
        }
        player.multiplier = item.multiplier;
      }

      if (itemId === 'streak-saver') {
        player.streakSaverCount += 1;
      }

      if (itemId === 'shield') {
        player.shieldActive = true;
      }

      player.coins -= item.cost;

      socket.emit('item-purchased', {
        itemId,
        item,
        newCoins: player.coins,
        newMultiplier: player.multiplier,
        streakSaverCount: player.streakSaverCount,
        shieldActive: player.shieldActive,
      });

      broadcastLeaderboard(roomCode, room);
    } catch (err) {
      console.error('buy-item error:', err);
    }
  });

  // ── End Game ──────────────────────────────────────────────────────────────
  socket.on('end-game', ({ roomCode }) => {
    try {
      const room = rooms.get(roomCode);
      if (!room) return;
      if (room.host.id !== socket.id) return;
      if (room.gameEnded) return;

      room.gameEnded = true;
      const leaderboard = getLeaderboard(room);

      io.to(roomCode).emit('game-over', {
        leaderboard,
        stats: {
          totalPlayers: room.players.size,
          difficulty: room.difficulty,
        },
      });

      setTimeout(() => rooms.delete(roomCode), 60000);
      console.log(`[Room] ${roomCode}: game ended`);
    } catch (err) {
      console.error('end-game error:', err);
    }
  });

  // ── Disconnect ────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    console.log(`[-] Client disconnected: ${socket.id}`);
    const roomCode = socket.data.roomCode;
    if (!roomCode) return;

    const room = rooms.get(roomCode);
    if (!room) return;

    if (socket.data.isHost) {
      // Host left → notify all players
      io.to(roomCode).emit('host-left', { message: 'Der Host hat das Spiel verlassen.' });
      rooms.delete(roomCode);
      console.log(`[Room] ${roomCode}: deleted (host left)`);
    } else {
      // Player left
      room.players.delete(socket.id);
      const playersList = Array.from(room.players.entries()).map(([id, p]) => ({ id, name: p.name }));
      io.to(roomCode).emit('player-left', {
        playerName: socket.data.playerName || 'Spieler',
        players: playersList,
      });
      if (room.gameStarted && !room.gameEnded) {
        broadcastLeaderboard(roomCode, room);
      }
      console.log(`[Room] ${roomCode}: ${socket.data.playerName} left`);
    }
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n✓ MatheDuell Server running on http://localhost:${PORT}\n`);
});
