import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [highScore, setHighScore] = useState(0);

  const handleScoreChange = (score: number) => {
    if (score > highScore) {
      setHighScore(score);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col lg:flex-row items-center justify-center p-4 lg:p-8 gap-8 lg:gap-16 relative overflow-hidden font-pixel scanlines text-cyan">
      <div className="static-bg"></div>
      
      {/* Main Game Area */}
      <div className="flex-1 w-full max-w-3xl z-10 flex flex-col items-center justify-center screen-tear">
        <SnakeGame onScoreChange={handleScoreChange} />
      </div>

      {/* Sidebar / Music Player */}
      <div className="w-full lg:w-96 z-10 flex flex-col gap-6">
        
        {/* Stats Panel */}
        <div className="bg-black border-4 border-magenta p-6 relative group hover:border-cyan transition-colors pulse-steady">
          <div className="absolute top-0 left-0 w-full h-1 bg-cyan opacity-50 animate-pulse"></div>
          <h3 className="text-magenta font-bold tracking-widest uppercase text-3xl mb-2 glitch-text group-hover:text-cyan" data-text="DIAGNOSTICS">DIAGNOSTICS</h3>
          <div className="flex items-end gap-3">
            <p className="text-cyan/60 text-2xl pb-1">PEAK_MEMORY:</p>
            <p className="text-6xl font-black text-cyan">{highScore.toString().padStart(4, '0')}B</p>
          </div>
        </div>

        {/* Music Player */}
        <MusicPlayer />
        
      </div>
      
    </div>
  );
}
