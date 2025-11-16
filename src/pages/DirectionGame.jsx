import React, { useState, useEffect, useCallback } from "react";
import { Player } from "@/api/entities";
import { GameScore } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowUp, ArrowDown, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function DirectionGame() {
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [playerPos, setPlayerPos] = useState({ x: 5, y: 5 });
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [gameFinished, setGameFinished] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(120);
  const [player, setPlayer] = useState(null);
  const [collectibles, setCollectibles] = useState([]);
  const [showFeedback, setShowFeedback] = useState(null);

  useEffect(() => {
    loadPlayer();
  }, []);

  useEffect(() => {
    if (gameStarted && !gameFinished && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameStarted) {
      finishGame();
    }
  }, [timeLeft, gameStarted, gameFinished]);

  const loadPlayer = async () => {
    try {
      const user = await User.me();
      const players = await Player.filter({ created_by: user.email });
      if (players.length > 0) {
        setPlayer(players[0]);
      }
    } catch (error) {
      console.error("Error loading player:", error);
    }
  };

  const generateQuestion = (level) => {
    const operations = ['+', '-', '*'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    let num1, num2, answer;
    
    switch(operation) {
      case '+':
        num1 = Math.floor(Math.random() * (10 + level * 5)) + 1;
        num2 = Math.floor(Math.random() * (10 + level * 5)) + 1;
        answer = num1 + num2;
        break;
      case '-':
        num1 = Math.floor(Math.random() * (10 + level * 5)) + 10;
        num2 = Math.floor(Math.random() * num1) + 1;
        answer = num1 - num2;
        break;
      case '*':
        num1 = Math.floor(Math.random() * (5 + level)) + 1;
        num2 = Math.floor(Math.random() * (5 + level)) + 1;
        answer = num1 * num2;
        break;
    }
    
    return {
      question: `${num1} ${operation} ${num2}`,
      answer: answer,
      options: generateOptions(answer)
    };
  };

  const generateOptions = (correctAnswer) => {
    const options = [correctAnswer];
    while (options.length < 4) {
      const wrong = correctAnswer + (Math.floor(Math.random() * 10) - 5);
      if (wrong > 0 && !options.includes(wrong)) {
        options.push(wrong);
      }
    }
    return options.sort(() => Math.random() - 0.5);
  };

  const generateCollectibles = () => {
    const newCollectibles = [];
    for (let i = 0; i < 4; i++) {
      let x, y;
      do {
        x = Math.floor(Math.random() * 10);
        y = Math.floor(Math.random() * 10);
      } while (x === playerPos.x && y === playerPos.y);
      
      newCollectibles.push({
        x,
        y,
        value: currentQuestion?.options[i] || 0,
        isCorrect: currentQuestion?.options[i] === currentQuestion?.answer
      });
    }
    setCollectibles(newCollectibles);
  };

  useEffect(() => {
    if (currentQuestion) {
      generateCollectibles();
    }
  }, [currentQuestion]);

  const startGame = (selectedLevel) => {
    setLevel(selectedLevel);
    setScore(0);
    setCorrectAnswers(0);
    setTotalQuestions(0);
    setGameStarted(true);
    setGameFinished(false);
    setStartTime(Date.now());
    setTimeLeft(120);
    setPlayerPos({ x: 5, y: 5 });
    setCurrentQuestion(generateQuestion(selectedLevel));
  };

  const handleKeyPress = useCallback((event) => {
    if (!gameStarted || gameFinished || showFeedback) return;

    let newPos = { ...playerPos };
    
    switch(event.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (playerPos.x > 0) newPos.x = playerPos.x - 1;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (playerPos.x < 9) newPos.x = playerPos.x + 1;
        break;
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (playerPos.y > 0) newPos.y = playerPos.y - 1;
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (playerPos.y < 9) newPos.y = playerPos.y + 1;
        break;
    }
    
    setPlayerPos(newPos);
    
    // Check if player collected an answer
    const collected = collectibles.find(c => c.x === newPos.x && c.y === newPos.y);
    if (collected) {
      handleCollect(collected);
    }
  }, [playerPos, collectibles, gameStarted, gameFinished, showFeedback]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const handleCollect = (collected) => {
    setTotalQuestions(prev => prev + 1);
    
    if (collected.isCorrect) {
      setCorrectAnswers(prev => prev + 1);
      setScore(prev => prev + (20 + level * 5));
      setShowFeedback('correct');
    } else {
      setShowFeedback('wrong');
    }
    
    setTimeout(() => {
      setShowFeedback(null);
      setCurrentQuestion(generateQuestion(level));
    }, 1000);
  };

  const finishGame = async () => {
    setGameFinished(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    
    try {
      await GameScore.create({
        game_type: "direction_game",
        level: level,
        score: score,
        correct_answers: correctAnswers,
        total_questions: totalQuestions,
        time_taken: timeTaken
      });

      if (player) {
        const newScore = player.total_score + score;
        const newLevel = Math.floor(newScore / 1000) + 1;
        
        await Player.update(player.id, {
          total_score: newScore,
          current_level: Math.max(player.current_level, newLevel)
        });
      }
    } catch (error) {
      console.error("Error saving game:", error);
    }
  };

  if (!gameStarted) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link to={createPageUrl("Home")}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-white">Direction Math Navigator 🧭</h1>
          </div>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-center">Choose Your Difficulty Level</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5].map((levelNum) => (
                  <Button 
                    key={levelNum}
                    onClick={() => startGame(levelNum)}
                    className="h-20 text-lg font-bold"
                    variant="default"
                  >
                    Level {levelNum}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-6xl mb-4">🎮</div>
                <h3 className="text-xl font-semibold mb-4">How to Play</h3>
                <ul className="text-left space-y-2 max-w-md mx-auto">
                  <li>• Use arrow keys (or WASD) to move around</li>
                  <li>• Collect the circle with the correct answer</li>
                  <li>• Answer math questions by navigating to them</li>
                  <li>• You have 2 minutes to score as much as possible</li>
                </ul>
                <div className="mt-4 flex justify-center gap-2">
                  <ArrowUp className="w-6 h-6" />
                  <ArrowDown className="w-6 h-6" />
                  <ArrowLeft className="w-6 h-6" />
                  <ArrowRight className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameFinished) {
    const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Game Complete! 🎉</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-6xl">
                  {accuracy >= 80 ? "🏆" : accuracy >= 60 ? "🥈" : "🥉"}
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{score}</div>
                    <div className="text-sm text-gray-600">Points</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{correctAnswers}/{totalQuestions}</div>
                    <div className="text-sm text-gray-600">Correct</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{accuracy}%</div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button onClick={() => startGame(level)}>
                    Play Again
                  </Button>
                  <Link to={createPageUrl("Home")}>
                    <Button variant="outline">
                      Back to Home
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Game Header */}
        <div className="flex items-center justify-between mb-6">
          <Link to={createPageUrl("Home")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="text-center">
            <h2 className="text-xl font-bold text-white">Level {level}</h2>
            <div className="text-white/80">Navigate to the correct answer!</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{score}</div>
            <div className="text-sm text-white/80">Points</div>
          </div>
        </div>

        {/* Timer and Question */}
        <Card className="mb-6">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="text-xl font-bold">Time: {timeLeft}s</div>
              <div className="text-2xl font-bold text-center flex-1">
                {currentQuestion?.question} = ?
              </div>
              <div className="text-sm text-gray-600">
                Score: {correctAnswers}/{totalQuestions}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Game Grid */}
        <Card className="relative">
          <CardContent className="p-4">
            <div className="grid grid-cols-10 gap-1 w-full max-w-2xl mx-auto">
              {Array.from({ length: 100 }, (_, index) => {
                const x = index % 10;
                const y = Math.floor(index / 10);
                const isPlayer = playerPos.x === x && playerPos.y === y;
                const collectible = collectibles.find(c => c.x === x && c.y === y);
                
                return (
                  <div
                    key={index}
                    className={`aspect-square border border-gray-300 flex items-center justify-center text-sm font-bold ${
                      isPlayer 
                        ? 'bg-blue-500 text-white rounded-full' 
                        : collectible
                          ? collectible.isCorrect 
                            ? 'bg-green-400 text-white rounded-full'
                            : 'bg-red-400 text-white rounded-full'
                          : 'bg-gray-100'
                    }`}
                  >
                    {isPlayer && '😊'}
                    {collectible && !isPlayer && collectible.value}
                  </div>
                );
              })}
            </div>
            
            {showFeedback && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                <div className={`text-6xl ${showFeedback === 'correct' ? 'text-green-400' : 'text-red-400'}`}>
                  {showFeedback === 'correct' ? '✅' : '❌'}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Controls */}
        <Card className="mt-6">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">Use arrow keys or WASD to move</p>
              <div className="grid grid-cols-3 gap-2 w-32 mx-auto">
                <div></div>
                <Button variant="outline" size="sm" className="pointer-events-none">↑</Button>
                <div></div>
                <Button variant="outline" size="sm" className="pointer-events-none">←</Button>
                <Button variant="outline" size="sm" className="pointer-events-none">↓</Button>
                <Button variant="outline" size="sm" className="pointer-events-none">→</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}