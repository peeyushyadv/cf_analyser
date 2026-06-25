import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import Hero from './components/Hero/Hero';
import Home from './pages/Home';
import Contests from './pages/Contests';
import Practice from './pages/Practice';

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <div className="app-layout">
          {/* Persistent sticky hero section */}
          <Hero />
          
          {/* Main content page container */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/contests" element={<Contests />} />
              <Route path="/practice" element={<Practice />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>

      <style>{`
        .app-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .main-content {
          flex: 1;
          width: 100%;
          padding-bottom: 60px;
        }
      `}</style>
    </UserProvider>
  );
}

export default App;
