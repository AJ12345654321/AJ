# MatheDuell – Gimkit-inspiriertes Mathe-Spiel

Ein multiplayer-fähiges Mathe-Lernspiel im Gimkit-Stil mit Münz-Wirtschaft, Shop, Upgrades und Live-Bestenliste.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Socket.io-client
- **Backend**: Node.js + Express + Socket.io
- **Kein Datenbankzugriff** – alles im Arbeitsspeicher

---

## Starten

### Backend

```bash
cd backend && npm install && npm start
```

Server läuft auf **http://localhost:3001**

### Frontend (neues Terminal)

```bash
cd frontend && npm install && npm run dev
```

### Öffne http://localhost:5173

---

## Spielmechanik

- **Host** erstellt ein Spiel und erhält einen Raumcode
- **Spieler** treten mit Name + Code bei
- Jeder beantwortet Fragen **im eigenen Tempo** (Multiple Choice, 4 Optionen)
- Richtige Antwort: **100 × Multiplikator** Münzen verdienen
- **Streak-Bonus**: 3 richtig in Folge → +50%; 7 in Folge → +100%
- **Falsche Antwort**: Streak zurück auf 0, −5% Münzen (min. 0)
- **Shop**: Münzen ausgeben für Multiplikatoren und Schutz-Items
- **Live-Bestenliste**: Echtzeit-Rangliste aller Spieler
- **Host** kann das Spiel starten und beenden

## Shop-Items

| Item | Kosten | Effekt |
|------|--------|--------|
| ⚡ ×2 Multiplikator | 500 | Verdiene doppelt |
| 🔥 ×3 Multiplikator | 2.500 | Verdiene dreifach |
| 💫 ×5 Multiplikator | 8.000 | Verdiene 5× so viel |
| 🛡️ Streak-Schutz | 750 | Schützt Streak einmal (Verbrauchsgut) |
| 🔰 Verlust-Schutz | 1.200 | Verhindert Verlust einmal (Verbrauchsgut) |

---

## Projektstruktur

```
/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.jsx          # Startseite
│   │   │   ├── HostSetup.jsx     # Spiel erstellen
│   │   │   ├── JoinGame.jsx      # Spiel beitreten
│   │   │   ├── WaitingRoom.jsx   # Warteraum
│   │   │   ├── GameScreen.jsx    # Haupt-Spielbildschirm
│   │   │   ├── EndScreen.jsx     # Ergebnisse & Podium
│   │   │   ├── LearningMode.jsx  # Solo-Lernmodus
│   │   │   └── MathQuestion.jsx  # Hilfs-Komponente
│   │   ├── App.jsx               # Router
│   │   ├── socket.js             # Socket.io Singleton
│   │   ├── main.jsx
│   │   └── index.css             # Tailwind + Animationen
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── backend/
    ├── server.js                 # Express + Socket.io Server
    └── package.json
```

---

## Socket.io Events

| Event | Richtung | Beschreibung |
|-------|----------|--------------|
| `create-game` | Client → Server | Spiel erstellen (Host) |
| `join-game` | Client → Server | Spiel beitreten (Spieler) |
| `start-game` | Client → Server | Spiel starten (nur Host) |
| `submit-answer` | Client → Server | Antwort absenden |
| `buy-item` | Client → Server | Shop-Artikel kaufen |
| `end-game` | Client → Server | Spiel beenden (nur Host) |
| `player-joined` | Server → Room | Neuer Spieler in Warteraum |
| `game-started` | Server → Room | Spiel gestartet |
| `answer-result` | Server → Player | Ergebnis + nächste Frage |
| `leaderboard-update` | Server → Room | Live-Bestenliste |
| `item-purchased` | Server → Player | Kauf erfolgreich |
| `game-over` | Server → Room | Spielende mit Ergebnissen |
| `host-left` | Server → Room | Host hat Verbindung getrennt |
