import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home.jsx';
import HostSetup from './components/HostSetup.jsx';
import JoinGame from './components/JoinGame.jsx';
import WaitingRoom from './components/WaitingRoom.jsx';
import GameScreen from './components/GameScreen.jsx';
import EndScreen from './components/EndScreen.jsx';
import SubjectSelect from './components/SubjectSelect.jsx';
import TopicSelect from './components/TopicSelect.jsx';
import FlashcardMode from './components/FlashcardMode.jsx';
import QuizMode from './components/QuizMode.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/host" element={<HostSetup />} />
        <Route path="/join" element={<JoinGame />} />
        <Route path="/waiting/:roomCode" element={<WaitingRoom />} />
        <Route path="/game/:roomCode" element={<GameScreen />} />
        <Route path="/results/:roomCode" element={<EndScreen />} />
        <Route path="/learn" element={<SubjectSelect />} />
        <Route path="/learn/:subjectId" element={<TopicSelect />} />
        <Route path="/learn/:subjectId/:topicId/cards" element={<FlashcardMode />} />
        <Route path="/learn/:subjectId/:topicId/quiz" element={<QuizMode />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
