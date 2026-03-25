import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "SYS.REQ(0x1A)", artist: "UNKNOWN_ENTITY", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "DATA_CORRUPTION", artist: "NULL_PTR", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "KERNEL_PANIC", artist: "VOID", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(console.error);
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnded = () => {
    playNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="flex flex-col w-full max-w-sm bg-black border-4 border-cyan p-6 relative pulse-steady">
      <div className="absolute top-0 right-0 w-4 h-4 border-b-4 border-l-4 border-magenta"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-t-4 border-r-4 border-magenta"></div>

      <div className="flex items-center justify-between mb-6 border-b-4 border-cyan/30 pb-2">
        <div className="flex items-center gap-3">
          <Terminal className="text-magenta" size={28} />
          <div>
            <h2 className="text-magenta font-bold tracking-wider text-2xl glitch-text" data-text="AUDIO_STREAM">AUDIO_STREAM</h2>
            <p className="text-cyan text-lg">STATUS: {isPlaying ? 'ACTIVE' : 'IDLE'}</p>
          </div>
        </div>
      </div>

      <div className="mb-6 text-left border-l-4 border-magenta pl-3">
        <h3 className="text-4xl font-bold text-white truncate uppercase">{currentTrack.title}</h3>
        <p className="text-cyan text-xl mt-1">SRC: {currentTrack.artist}</p>
      </div>

      {/* Progress Bar */}
      <div 
        className="h-4 w-full bg-black border border-cyan mb-6 cursor-pointer relative"
        onClick={handleProgressClick}
      >
        <div 
          className="h-full bg-magenta transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={playPrev}
          className="text-cyan hover:text-black hover:bg-cyan border-4 border-transparent hover:border-cyan p-2 controlled-hover"
        >
          <SkipBack size={32} />
        </button>
        
        <button 
          onClick={togglePlay}
          className="flex items-center justify-center border-4 border-magenta text-magenta hover:bg-magenta hover:text-black p-4 controlled-hover"
        >
          {isPlaying ? <Pause size={36} className="fill-current" /> : <Play size={36} className="fill-current" />}
        </button>
        
        <button 
          onClick={playNext}
          className="text-cyan hover:text-black hover:bg-cyan border-4 border-transparent hover:border-cyan p-2 controlled-hover"
        >
          <SkipForward size={32} />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 text-cyan">
        <button onClick={() => setIsMuted(!isMuted)} className="hover:text-magenta transition-colors">
          {isMuted || volume === 0 ? <VolumeX size={28} /> : <Volume2 size={28} />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-2 bg-black border border-cyan appearance-none cursor-pointer accent-magenta"
        />
      </div>

      {/* Tracklist */}
      <div className="mt-6 pt-4 border-t-4 border-cyan/30">
        <p className="text-xl text-magenta mb-3">DATA_BLOCKS</p>
        <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
          {TRACKS.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(idx);
                setIsPlaying(true);
              }}
              className={`w-full text-left px-3 py-2 border-4 flex items-center justify-between controlled-hover ${
                idx === currentTrackIndex 
                  ? 'bg-cyan text-black border-cyan pulse-steady' 
                  : 'bg-black text-cyan border-cyan/30 hover:border-cyan'
              }`}
            >
              <span className="text-2xl truncate pr-2">{track.title}</span>
              {idx === currentTrackIndex && isPlaying && (
                <span className="animate-pulse">_</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnded}
      />
    </div>
  );
}
