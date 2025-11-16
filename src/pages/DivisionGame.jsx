import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { GameScore } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Divide, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function DivisionGame() {
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions] = useState(15);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(25);
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    loadPlayer();
  }, []);

  useEffect(() => {
    if (gameStarted && !gameFinished && timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameFinished && !showResult) {
      handleSubmitAnswer();
    }
  }, [timeLeft, gameStarted, gameFinished, showResult]);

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
    const divisor = Math.floor(Math.random() * (5 + level)) + 2;
    const quotient = Math.floor(Math.random() * (10 + level * 2)) + 1;
    const dividend = divisor * quotient;
    
    return {
      num1: dividend,
      num2: divisor,
      answer: quotient
    };
  };

  const startGame = (selectedLevel) => {
    setLevel(selectedLevel);
    setScore(0);
    setQuestionIndex(0);
    setCorrectAnswers(0);
    setGameStarted(true);
    setGameFinished(false);
    setStartTime(Date.now());
    setTimeLeft(25);
    setCurrentQuestion(generateQuestion(selectedLevel));
  };

  const handleSubmitAnswer = () => {
    const correct = parseInt(userAnswer) === currentQuestion.answer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setCorrectAnswers(prev => prev + 1);
      setScore(prev => prev + (timeLeft > 18 ? 25 : timeLeft > 12 ? 20 : timeLeft > 6 ? 15 : 10));
    }

    setTimeout(() => {
      setShowResult(false);
      setUserAnswer("");
      setTimeLeft(25);
      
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
        game_type: "division",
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
            <h1 className="text-3xl font-bold text-white">Division Quest ➗</h1>
          </div>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-center">Choose Your Challenge Level</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5].map((levelNum) => (
                  <Button 
                    key={levelNum}
                    onClick={() => startGame(levelNum)}
                    className="h-20 text-lg font-bold bg-teal-500 hover:bg-teal-600"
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
                <Divide className="w-16 h-16 mx-auto text-teal-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Game Rules</h3>
                <ul className="text-left space-y-2 max-w-md mx-auto">
                  <li>• Solve 15 division problems</li>
                  <li>• 25 seconds per question</li>
                  <li>• Higher levels = harder divisions</li>
                  <li>• Faster answers = more points!</li>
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
              <CardTitle className="text-3xl">Division Quest Complete! 🎉</CardTitle>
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
                  <Button onClick={() => startGame(level)} className="bg-teal-500 hover:bg-teal-600">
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
            <h2 className="text-xl font-bold text-white">Division Level {level}</h2>
            <div className="text-white/80">Question {questionIndex + 1} of {totalQuestions}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{score}</div>
            <div className="text-sm text-white/80">Points</div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={(questionIndex / totalQuestions) * 100} className="mb-6" />

        {/* Timer */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center gap-4">
              <div className="text-2xl font-bold">⏰ {timeLeft}s</div>
              <Progress 
                value={(timeLeft / 25) * 100} 
                className={`w-32 ${timeLeft <= 7 ? 'text-red-500' : ''}`} 
              />
            </div>
          </CardContent>
        </Card>

        {/* Question Card */}
        <Card className="mb-6">
          <CardContent className="pt-8 pb-8">
            {showResult ? (
              <div className="text-center">
                <div className={`text-6xl mb-4 ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                  {isCorrect ? '✅' : '❌'}
                </div>
                <div className="text-xl">
                  {isCorrect ? 'Correct! Great job!' : `Wrong! Answer was ${currentQuestion.answer}`}
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-6xl font-bold mb-6 flex items-center justify-center gap-4">
                  <span>{currentQuestion?.num1}</span>
                  <Divide className="w-12 h-12 text-teal-500" />
                  <span>{currentQuestion?.num2}</span>
                  <span>=</span>
                  <span>?</span>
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
                  className="mt-6 text-lg px-8 py-3 bg-teal-500 hover:bg-teal-600"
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