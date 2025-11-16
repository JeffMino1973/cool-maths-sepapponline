import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { GameScore } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Clock, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TimedTimesTablesGame() {
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions] = useState(20);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(10);
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    loadPlayer();
  }, []);

  useEffect(() => {
    if (gameStarted && !gameFinished && timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameFinished && !showResult) {
      handleTimeUp();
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

  const generateQuestion = () => {
    const table = Math.floor(Math.random() * 13); // 0-12 times tables
    const multiplier = Math.floor(Math.random() * 12) + 1;
    return {
      num1: table,
      num2: multiplier,
      answer: table * multiplier
    };
  };

  const startGame = () => {
    setScore(0);
    setQuestionIndex(0);
    setCorrectAnswers(0);
    setGameStarted(true);
    setGameFinished(false);
    setStartTime(Date.now());
    setTimeLeft(10);
    setCurrentQuestion(generateQuestion());
  };

  const handleSubmitAnswer = () => {
    const correct = parseInt(userAnswer) === currentQuestion.answer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setCorrectAnswers(prev => prev + 1);
      // More points for faster answers
      const timeBonus = Math.max(0, timeLeft * 2);
      setScore(prev => prev + 20 + timeBonus);
    }

    setTimeout(() => {
      nextQuestion();
    }, 1000);
  };

  const handleTimeUp = () => {
    setIsCorrect(false);
    setShowResult(true);
    
    setTimeout(() => {
      nextQuestion();
    }, 1000);
  };

  const nextQuestion = () => {
    setShowResult(false);
    setUserAnswer("");
    setTimeLeft(10);
    
    if (questionIndex + 1 < totalQuestions) {
      setQuestionIndex(prev => prev + 1);
      setCurrentQuestion(generateQuestion());
    } else {
      finishGame();
    }
  };

  const finishGame = async () => {
    setGameFinished(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    
    try {
      await GameScore.create({
        game_type: "times_tables",
        level: 1,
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
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex items-center gap-4 mb-6 justify-center">
            <Link to={createPageUrl("Park")}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-white">Timed Times Tables ⏰</h1>
          </div>
          
          <Card>
            <CardContent className="pt-8">
              <div className="text-6xl mb-6">🏃‍♂️💨</div>
              <h3 className="text-2xl font-bold mb-4">Ready for the Speed Challenge?</h3>
              <p className="text-gray-600 mb-6">
                Answer 20 random times table questions as fast as you can!<br/>
                You have 10 seconds per question. Faster answers = more points!
              </p>
              <Button 
                onClick={startGame}
                size="lg"
                className="text-xl px-8 py-4 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
              >
                Start Race! 🏁
              </Button>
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
              <CardTitle className="text-3xl">Speed Race Complete! 🏁</CardTitle>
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
                  <Button onClick={startGame}>
                    Race Again
                  </Button>
                  <Link to={createPageUrl("Park")}>
                    <Button variant="outline">
                      Back to Park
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
          <Link to={createPageUrl("Park")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="text-center">
            <h2 className="text-xl font-bold text-white">Speed Challenge</h2>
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
              <Clock className="w-8 h-8 text-red-500" />
              <div className={`text-3xl font-bold ${timeLeft <= 3 ? 'text-red-500 animate-pulse' : 'text-blue-600'}`}>
                {timeLeft}s
              </div>
              <Progress 
                value={(timeLeft / 10) * 100} 
                className={`w-32 ${timeLeft <= 3 ? 'text-red-500' : ''}`} 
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
                  className="mt-6 text-lg px-8 py-3 bg-red-500 hover:bg-red-600"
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