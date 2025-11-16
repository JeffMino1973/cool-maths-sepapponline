import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { GameScore } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TimesTablesGame() {
  const [level, setLevel] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [score, setScore] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions] = useState(10);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    loadPlayer();
    // Get table from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const tableParam = urlParams.get('table');
    if (tableParam && !gameStarted) {
      if (tableParam === 'mixed') {
        setLevel(-1); // Use -1 for mixed mode
      } else {
        setLevel(parseInt(tableParam));
      }
    }
  }, []);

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
    let table;
    if (level === -1) {
      // Mixed mode - random table from 0-12
      table = Math.floor(Math.random() * 13);
    } else {
      // Specific table (including 0)
      table = level;
    }
    const multiplier = Math.floor(Math.random() * 12) + 1;
    return {
      num1: table,
      num2: multiplier,
      answer: table * multiplier
    };
  };

  const startGame = (selectedLevel) => {
    // Use the level from URL if available, otherwise use selected level
    const urlParams = new URLSearchParams(window.location.search);
    const tableParam = urlParams.get('table');
    let actualLevel = selectedLevel;
    
    if (tableParam) {
      actualLevel = tableParam === 'mixed' ? -1 : parseInt(tableParam);
    }

    setLevel(actualLevel);
    setScore(0);
    setQuestionIndex(0);
    setCorrectAnswers(0);
    setGameStarted(true);
    setGameFinished(false);
    setStartTime(Date.now());
    setCurrentQuestion(generateQuestion(actualLevel));
  };

  const handleSubmitAnswer = () => {
    const correct = parseInt(userAnswer) === currentQuestion.answer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setCorrectAnswers(prev => prev + 1);
      setScore(prev => prev + 20); // Fixed score per correct answer
    }

    setTimeout(() => {
      setShowResult(false);
      setUserAnswer("");
      
      if (questionIndex + 1 < totalQuestions) {
        setQuestionIndex(prev => prev + 1);
        setCurrentQuestion(generateQuestion(level));
      } else {
        finishGame();
      }
    }, 1500);
  };

  const finishGame = async () => {
    setGameFinished(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    
    try {
      await GameScore.create({
        game_type: "times_tables",
        level: level === -1 ? 0 : level, // Store mixed as 0 in database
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
    const urlParams = new URLSearchParams(window.location.search);
    const tableParam = urlParams.get('table');
    
    if (tableParam) {
      // Auto-start if table is specified in URL
      const actualLevel = tableParam === 'mixed' ? -1 : parseInt(tableParam);
      return (
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="flex items-center gap-4 mb-6 justify-center">
              <Link to={createPageUrl("Home")}>
                <Button variant="outline" size="icon">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              </Link>
              <h1 className="text-3xl font-bold text-white">
                {tableParam === 'mixed' ? 'Mixed Times Tables' : `${tableParam} Times Table`} 🔢
              </h1>
            </div>
            
            <Card>
              <CardContent className="pt-8">
                <div className="text-6xl mb-6">🚀</div>
                <h3 className="text-2xl font-bold mb-4">Ready to start?</h3>
                <p className="text-gray-600 mb-6">
                  {tableParam === 'mixed' 
                    ? 'You\'ll get random times table questions from 0-12!'
                    : `You'll practice the ${tableParam} times table!`
                  }
                </p>
                <Button 
                  onClick={() => startGame(actualLevel)}
                  size="lg"
                  className="text-xl px-8 py-4"
                >
                  Start Game! 🎯
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Original level selection screen if no table specified
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link to={createPageUrl("Home")}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-white">Times Tables Challenge 🔢</h1>
          </div>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-center">Choose Your Challenge Level</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({length: 13}, (_, i) => (
                  <Button 
                    key={i}
                    onClick={() => startGame(i)}
                    className="h-20 text-lg font-bold"
                    variant="default"
                  >
                    {i} Times
                  </Button>
                ))}
                <Button 
                  onClick={() => startGame(-1)}
                  className="h-20 text-lg font-bold"
                  variant="secondary"
                >
                  Mixed
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Game Rules</h3>
                <ul className="text-left space-y-2 max-w-md mx-auto">
                  <li>• Answer 10 multiplication questions</li>
                  <li>• Take your time - no rush!</li>
                  <li>• Get 20 points for each correct answer</li>
                  <li>• Choose your times table or play mixed mode</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameFinished) {
    const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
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
      <div className="max-w-2xl mx-auto">
        {/* Game Header */}
        <div className="flex items-center justify-between mb-6">
          <Link to={createPageUrl("Home")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="text-center">
            <h2 className="text-xl font-bold text-white">
              {level === -1 ? "Mixed Tables" : `${level} Times Table`}
            </h2>
            <div className="text-white/80">Question {questionIndex + 1} of {totalQuestions}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{score}</div>
            <div className="text-sm text-white/80">Points</div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={(questionIndex / totalQuestions) * 100} className="mb-6" />

        {/* Question Card */}
        <Card className="mb-6">
          <CardContent className="pt-8 pb-8">
            {showResult ? (
              <div className="text-center">
                <div className={`text-6xl mb-4 ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                  {isCorrect ? '✅' : '❌'}
                </div>
                <div className="text-xl">
                  {isCorrect ? 'Correct!' : `Wrong! Answer was ${currentQuestion.answer}`}
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-6xl font-bold mb-6">
                  {currentQuestion?.num1} × {currentQuestion?.num2} = ?
                </div>
                <div className="flex justify-center">
                  <input
                    type="number"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    className="text-4xl text-center w-32 p-4 border-2 border-gray-300 rounded-lg"
                    autoFocus
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && userAnswer) {
                        handleSubmitAnswer();
                      }
                    }}
                  />
                </div>
                <Button 
                  onClick={handleSubmitAnswer}
                  className="mt-6 text-lg px-8 py-3"
                  disabled={!userAnswer}
                >
                  Submit Answer
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}