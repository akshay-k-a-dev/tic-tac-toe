import React, { useState } from 'react';
import { RotateCcw, Trophy, Users } from 'lucide-react';

type Player = 'X' | 'O';
type GameState = 'playing' | 'won' | 'draw';

interface GameStatus {
  state: GameState;
  winner?: Player;
  winningLine?: number[];
}

function App() {
  const [board, setBoard] = useState<(Player | null)[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [gameStatus, setGameStatus] = useState<GameStatus>({ state: 'playing' });
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
  ];

  const checkWinner = (newBoard: (Player | null)[]): GameStatus => {
    // Check for winning combinations
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      if (newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c]) {
        return {
          state: 'won',
          winner: newBoard[a] as Player,
          winningLine: combination
        };
      }
    }

    // Check for draw
    if (newBoard.every(cell => cell !== null)) {
      return { state: 'draw' };
    }

    return { state: 'playing' };
  };

  const handleCellClick = (index: number) => {
    if (board[index] || gameStatus.state !== 'playing') return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const newGameStatus = checkWinner(newBoard);
    setGameStatus(newGameStatus);

    if (newGameStatus.state === 'won') {
      setScores(prev => ({
        ...prev,
        [newGameStatus.winner!]: prev[newGameStatus.winner!] + 1
      }));
    } else if (newGameStatus.state === 'draw') {
      setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setGameStatus({ state: 'playing' });
  };

  const resetScores = () => {
    setScores({ X: 0, O: 0, draws: 0 });
  };

  const getStatusMessage = () => {
    switch (gameStatus.state) {
      case 'won':
        return `Player ${gameStatus.winner} wins!`;
      case 'draw':
        return "It's a draw!";
      default:
        return `Player ${currentPlayer}'s turn`;
    }
  };

  const getCellClasses = (index: number) => {
    const baseClasses = "aspect-square bg-white rounded-xl border-2 border-gray-200 flex items-center justify-center text-4xl font-bold cursor-pointer transition-all duration-200 hover:border-blue-300 hover:shadow-md hover:scale-105 active:scale-95";
    
    if (board[index]) {
      return `${baseClasses} cursor-not-allowed ${board[index] === 'X' ? 'text-blue-600' : 'text-red-500'}`;
    }

    if (gameStatus.state !== 'playing') {
      return `${baseClasses} cursor-not-allowed opacity-75`;
    }

    if (gameStatus.winningLine?.includes(index)) {
      return `${baseClasses} bg-green-100 border-green-400`;
    }

    return baseClasses;
  };

  const getWinningCellClasses = (index: number) => {
    if (gameStatus.winningLine?.includes(index)) {
      return "bg-green-100 border-green-400 shadow-lg";
    }
    return "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Users className="w-8 h-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-800">Tic-Tac-Toe</h1>
          </div>
          <p className="text-gray-600">Challenge your friend to a classic game!</p>
        </div>

        {/* Scoreboard */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Scoreboard
            </h2>
            <button
              onClick={resetScores}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Reset
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-blue-600">X</div>
              <div className="text-sm text-gray-600">{scores.X} wins</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-gray-600">⚡</div>
              <div className="text-sm text-gray-600">{scores.draws} draws</div>
            </div>
            <div className="bg-red-50 rounded-lg p-3">
              <div className="text-2xl font-bold text-red-500">O</div>
              <div className="text-sm text-gray-600">{scores.O} wins</div>
            </div>
          </div>
        </div>

        {/* Game Status */}
        <div className="text-center mb-6">
          <div className={`text-xl font-semibold p-3 rounded-lg ${
            gameStatus.state === 'won' 
              ? 'bg-green-100 text-green-700' 
              : gameStatus.state === 'draw'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-blue-100 text-blue-700'
          }`}>
            {getStatusMessage()}
          </div>
        </div>

        {/* Game Board */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="grid grid-cols-3 gap-3">
            {board.map((cell, index) => (
              <button
                key={index}
                onClick={() => handleCellClick(index)}
                className={`${getCellClasses(index)} ${getWinningCellClasses(index)}`}
                disabled={!!cell || gameStatus.state !== 'playing'}
              >
                {cell && (
                  <span className="animate-in zoom-in-50 duration-200">
                    {cell}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3">
          <button
            onClick={resetGame}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
            New Game
          </button>
        </div>

        {/* Game Rules */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p className="mb-2">🎯 Get three in a row to win!</p>
          <p>✨ Rows, columns, or diagonals count</p>
        </div>
      </div>
    </div>
  );
}

export default App;