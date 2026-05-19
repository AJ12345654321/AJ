# MatheDuell – Mathe lernen & spielen

Ein interaktives Mathe-Lernspiel mit Einzelspieler-Lernmodus und Echtzeit-Multiplayer-Duell.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Socket.io-client
- **Backend**: Node.js + Express + Socket.io
- **Kein Datenbankzugriff** – alles im Arbeitsspeicher

---

## Schnellstart

### 1. Backend starten

```bash
cd backend
npm install
npm start
# oder für Entwicklung (mit auto-reload):
npm run dev
```

Der Server läuft auf **http://localhost:3001**.

### 2. Frontend starten

```bash
cd frontend
npm install
npm run dev
```

Das Frontend öffnet sich auf **http://localhost:5173**.

---

## App-Funktionen

### Lernmodus (`/learn`)
- Matheaufgaben in 3 Schwierigkeitsstufen:
  - **Leicht**: Addition & Subtraktion, Zahlen 1–10
  - **Mittel**: +/−/×, Zahlen 1–50
  - **Schwer**: Alle Operationen (÷ mit ganzzahligem Ergebnis) + Brüche, Zahlen 1–100
- Streak-Counter (3er-Serie = Bonuspunkte)
- 3 Leben
- Sofortiges Feedback mit Animation

### Mehrspieler-Duell (`/multiplayer`)
- Spieler erstellt einen Raum und erhält einen 6-stelligen Code
- Zweiter Spieler tritt mit dem Code bei
- Beide sehen dieselbe Aufgabe gleichzeitig
- Wer zuerst richtig antwortet, bekommt einen Punkt
- Erster mit **10 Punkten** gewinnt

---

## Projektstruktur

```
/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.jsx            # Startseite mit Hero-Bereich
│   │   │   ├── LearningMode.jsx    # Einzelspieler-Lernmodus
│   │   │   ├── MultiplayerLobby.jsx# Lobby (Raum erstellen/beitreten)
│   │   │   ├── GameRoom.jsx        # Multiplayer-Spielraum
│   │   │   ├── ScoreBoard.jsx      # Live-Punktestand für beide Spieler
│   │   │   └── MathQuestion.jsx    # Wiederverwendbare Aufgaben-Komponente
│   │   ├── App.jsx                 # Router
│   │   ├── main.jsx
│   │   └── index.css               # Tailwind + Custom Animations
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── backend/
    ├── server.js                   # Express + Socket.io Server
    └── package.json
```

---

## Socket.io Events

| Event               | Richtung         | Beschreibung                              |
|---------------------|------------------|-------------------------------------------|
| `create-room`       | Client → Server  | Erstellt einen neuen Raum                 |
| `join-room`         | Client → Server  | Tritt einem Raum bei                      |
| `game-start`        | Server → Clients | Spiel beginnt (beide Spieler da)          |
| `answer`            | Client → Server  | Antwort des Spielers                      |
| `score-update`      | Server → Clients | Aktualisierter Punktestand                |
| `new-question`      | Server → Clients | Neue Aufgabe nach korrekter Antwort       |
| `wrong-answer`      | Server → Client  | Falsche Antwort (nur an den Sender)       |
| `game-over`         | Server → Clients | Spielende mit Gewinner                    |
| `opponent-disconnected` | Server → Client | Gegner hat getrennt                   |
