import { useState, useEffect, useCallback, useRef } from 'react';
import { Terminal, RotateCcw, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 150;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);

  const directionQueue = useRef<Point[]>([]);
  const currentDirection = useRef<Point>(INITIAL_DIRECTION);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    currentDirection.current = INITIAL_DIRECTION;
    directionQueue.current = [];
    setScore(0);
    onScoreChange(0);
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted) {
        setIsPaused(p => !p);
        return;
      }

      if (gameOver || isPaused) return;

      const queue = directionQueue.current;
      const lastDir = queue.length > 0 ? queue[queue.length - 1] : currentDirection.current;

      let newDir = null;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (lastDir.y !== 1) newDir = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (lastDir.y !== -1) newDir = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (lastDir.x !== 1) newDir = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (lastDir.x !== -1) newDir = { x: 1, y: 0 };
          break;
      }

      if (newDir && queue.length < 3) {
        queue.push(newDir);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused, hasStarted]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        
        if (directionQueue.current.length > 0) {
          const nextDir = directionQueue.current.shift()!;
          currentDirection.current = nextDir;
          setDirection(nextDir);
        }

        const newHead = {
          x: head.x + currentDirection.current.x,
          y: head.y + currentDirection.current.y,
        };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const currentSpeed = Math.max(50, BASE_SPEED - Math.floor(score / 50) * 10);
    const timeoutId = setTimeout(moveSnake, currentSpeed);

    return () => clearTimeout(timeoutId);
  }, [snake, food, gameOver, isPaused, hasStarted, score, onScoreChange, generateFood]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto">
      
      {/* Game Header */}
      <div className="flex items-center justify-between w-full mb-6 px-4 py-3 bg-black border-4 border-cyan pulse-steady">
        <div className="flex items-center gap-3">
          <Terminal className="text-magenta" size={32} />
          <h1 className="text-3xl font-bold text-cyan tracking-widest uppercase glitch-text" data-text="SYSTEM.SNAKE">
            SYSTEM.SNAKE
          </h1>
        </div>
        <div className="flex items-center gap-2 bg-black px-4 py-2 border-4 border-magenta">
          <span className="text-2xl font-bold text-magenta">
            MEM: {score.toString().padStart(4, '0')}B
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative p-1 bg-black border-4 border-cyan">
        <div 
          className="grid bg-black"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(100vw - 4rem, 500px)',
            height: 'min(100vw - 4rem, 500px)',
            backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)',
            backgroundSize: 'calc(100% / 20) calc(100% / 20)'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.some((segment, idx) => idx !== 0 && segment.x === x && segment.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className="w-full h-full flex items-center justify-center"
              >
                {isHead && (
                  <div className="w-[100%] h-[100%] bg-cyan border border-black z-10" />
                )}
                {isBody && (
                  <div className="w-[90%] h-[90%] bg-cyan/80 border border-black z-10" />
                )}
                {isFood && (
                  <div className="w-[80%] h-[80%] bg-magenta animate-pulse z-10" />
                )}
              </div>
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-magenta m-2">
            {!hasStarted ? (
              <div className="text-center">
                <Terminal className="w-24 h-24 text-cyan mx-auto mb-6" />
                <button 
                  onClick={resetGame}
                  className="flex items-center gap-3 px-8 py-4 bg-black border-4 border-cyan text-cyan font-bold text-3xl uppercase tracking-widest controlled-hover cursor-pointer"
                >
                  <Play size={32} className="fill-current" /> INITIALIZE
                </button>
                <p className="mt-6 text-magenta text-xl pulse-steady">AWAITING INPUT...</p>
              </div>
            ) : gameOver ? (
              <div className="text-center">
                <h2 className="text-6xl font-black text-magenta mb-4 uppercase tracking-widest glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                <div className="mb-10 border-y-4 border-cyan py-4 pulse-steady">
                  <p 
                    className="text-4xl text-white tracking-widest"
                  >
                    DATA_LOSS: <span className="text-cyan">{score}B</span>
                  </p>
                </div>
                <button 
                  onClick={resetGame}
                  className="flex items-center gap-3 px-8 py-4 mx-auto bg-black border-4 border-magenta text-magenta font-bold text-3xl uppercase tracking-widest controlled-hover cursor-pointer"
                >
                  <RotateCcw size={32} /> REBOOT_SEQ
                </button>
              </div>
            ) : isPaused ? (
              <div className="text-center">
                <h2 className="text-6xl font-black text-cyan mb-8 uppercase tracking-widest glitch-text" data-text="SYS_HALTED">SYS_HALTED</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="flex items-center gap-3 px-8 py-4 mx-auto bg-black border-4 border-cyan text-cyan font-bold text-3xl uppercase tracking-widest controlled-hover cursor-pointer"
                >
                  <Play size={32} className="fill-current" /> RESUME_EXEC
                </button>
                <p className="mt-6 text-magenta text-xl pulse-steady">PRESS SPACE TO CONTINUE</p>
              </div>
            ) : null}
          </div>
        )}
      </div>
      
      <div className="mt-6 text-center text-cyan text-xl uppercase tracking-widest border-b-4 border-magenta pb-1 pulse-steady">
        <p>INPUT: [ARROWS/WASD] | INTERRUPT: [SPACE]</p>
      </div>
    </div>
  );
}
