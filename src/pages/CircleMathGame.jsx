import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { GameScore } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function CircleMathGame() {
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [circles, setCircles] = useState([]);
  const [gameFinished, setGameFinished] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [player, setPlayer] = useState(null);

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

  const generateCircles = (level) => {
    const numCircles = Math.min(8 + level * 2, 16);
    const newCircles = [];
    
    for (let i = 0; i < numCircles; i++) {
      const num1 = Math.floor(Math.random() * (5 + level * 2)) + 1;
      const num2 = Math.floor(Math.random() * (5 + level * 2)) + 1;
      const operation = Math.random() > 0.5 ? '+' : '-';
      const answer = operation === '+' ? num1 + num2 : Math.abs(num1 - num2);
      const isCorrect = Math.random() > 0.3;
      
      newCircles.push({
        id: i,
        question: `${num1} ${operation} ${num2}`,
        answer: answer,
        displayAnswer: isCorrect ? answer : answer + (Math.random() > 0.5 ? 1 : -1),
        isCorrect: isCorrect,
        x: Math.random() * 70 + 10,
        y: Math.random() * 70 + 10,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`,
        clicked: false
      });
    }
    
    setCircles(newCircles);
  };

  const startGame = (selectedLevel) => {
    setLevel(selectedLevel);
    setScore(0);
    setCorrectAnswers(0);
    setTotalClicks(0);
    setGameStarted(true);
    setGameFinished(false);
    setStartTime(Date.now());
    setTimeLeft(60);
    generateCircles(selectedLevel);
  };

  const handleCircleClick = (circleId) => {
    const clickedCircle = circles.find(c => c.id === circleId);
    if (clickedCircle.clicked) return;

    setTotalClicks(prev => prev + 1);
    
    const newCircles = circles.map(circle => 
      circle.id === circleId ? { ...circle, clicked: true } : circle
    );
    setCircles(newCircles);

    if (clickedCircle.isCorrect) {
      setCorrectAnswers(prev => prev + 1);
      setScore(prev => prev + 10 + (level * 5));
    } else {
      setScore(prev => Math.max(0, prev - 5));
    }

    // Generate new circle after a delay
    setTimeout(() => {
      const remainingCircles = newCircles.filter(c => !c.clicked);
      if (remainingCircles.length < 3) {
        generateCircles(level);
      }
    }, 500);
  };

  const finishGame = async () => {
    setGameFinished(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    
    try {
      await GameScore.create({
        game_type: "circle_math",
        level: level,
        score: score,
        correct_answers: correctAnswers,
        total_questions: totalClicks,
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
            <h1 className="text-3xl font-bold text-white">Circle Math Adventure 🎯</h1>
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
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-xl font-semibold mb-4">How to Play</h3>
                <ul className="text-left space-y-2 max-w-md mx-auto">
                  <li>• Click on circles with CORRECT math answers</li>
                  <li>• Avoid circles with wrong answers</li>
                  <li>• You have 60 seconds to score as much as possible</li>
                  <li>• Correct clicks: +10 points, Wrong clicks: -5 points</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameFinished) {
    const accuracy = totalClicks > 0 ? Math.round((correctAnswers / totalClicks) * 100) : 0;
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
                    <div className="text-2xl font-bold text-blue-600">{correctAnswers}/{totalClicks}</div>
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
            <div className="text-white/80">Click the correct circles!</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{score}</div>
            <div className="text-sm text-white/80">Points</div>
          </div>
        </div>

        {/* Timer */}
        <Card className="mb-6">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center justify-center gap-4">
              <div className="text-xl font-bold">Time: {timeLeft}s</div>
              <div className="text-sm text-gray-600">
                Correct: {correctAnswers} | Total: {totalClicks}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Game Area */}
        <Card className="h-96 relative overflow-hidden">
          <CardContent className="p-0 h-full relative">
            {circles.map((circle) => (
              <button
                key={circle.id}
                onClick={() => handleCircleClick(circle.id)}
                disabled={circle.clicked}
                className={`absolute w-16 h-16 rounded-full flex flex-col items-center justify-center text-white font-bold text-xs transition-all duration-300 hover:scale-110 ${
                  circle.clicked 
                    ? (circle.isCorrect ? 'bg-green-500 scale-125' : 'bg-red-500 scale-75 opacity-50')
                    : 'shadow-lg hover:shadow-xl'
                }`}
                style={{
                  left: `${circle.x}%`,
                  top: `${circle.y}%`,
                  backgroundColor: circle.clicked ? undefined : circle.color
                }}
              >
                <div className="text-[10px]">{circle.question}</div>
                <div className="text-sm font-bold">{circle.displayAnswer}</div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}