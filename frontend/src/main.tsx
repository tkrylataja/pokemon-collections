import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import HomePage from './pages/HomePage';
import CreatePage from './pages/CreatePage';
import ListDetailPage from './pages/ListDetailPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/lists/:id" element={<ListDetailPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
