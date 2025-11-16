import React, { useState, useEffect } from "react";
import { MultiplayerGame } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Users, Clock, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MultiplayerRace() {
  const [user, setUser] = useState(null);
  const [game, setGame] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [myScore, setMyScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);

  useEffect(() => {
    loadUser();
    const urlParams = new URLSearchParams(window.location.search);
    const gameCode = urlParams.get('game');
    if (gameCode) {
      loadGame(gameCode);
    }
  }, []);

  useEffect(() => {
    if (gameStarted && !gameFinished && timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameFinished && !showResult) {
      handleTimeUp();
    }
  }, [timeLeft, gameStarted, gameFinished, showResult]);

  const loadUser = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const loadGame = async (gameCode) => {
    try {
      const games = await MultiplayerGame.filter({ game_code: gameCode });
      if (games.length > 0) {
        setGame(games[0]);
      }
    } catch (error) {
      console.error("Error loading game:", error);
    }
  };

  const generateQuestion = () => {
    const table = Math.floor(Math.random() * 13);
    const multiplier = Math.floor(Math.random() * 12) + 1;
    return {
      num1: table,
      num2: multiplier,
      answer: table * multiplier
    };
  };

  const startGame = async () => {
    if (!game || !user) return;
    
    try {
      await MultiplayerGame.update(game.id, {
        status: "in_progress"
      });
      
      setGameStarted(true);
      setCurrentQuestion(generateQuestion());
      setTimeLeft(10);
    } catch (error) {
      console.error("Error starting game:", error);
    }
  };

  const handleSubmitAnswer = async () => {
    const correct = parseInt(userAnswer) === currentQuestion.answer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      const points = Math.max(10, timeLeft * 2);
      setMyScore(prev => prev + points);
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
    
    if (questionIndex + 1 < 20) {
      setQuestionIndex(prev => prev + 1);
      setCurrentQuestion(generateQuestion());
    } else {
      finishGame();
    }
  };

  const finishGame = async () => {
    setGameFinished(true);
    
    if (!game || !user) return;
    
    try {
      const updatedPlayers = game.players.map(player => 
        player.email === user.email 
          ? { ...player, score: myScore, finished: true }
          : player
      );
      
      await MultiplayerGame.update(game.id, {
        players: updatedPlayers,
        status: "finished"
      });
    } catch (error) {
      console.error("Error finishing game:", error);
    }
  };

  if (!user || !game) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!gameStarted) {
    const isHost = game.host_email === user.email;
    
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Link to={createPageUrl("Park")}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-white">Multiplayer Race 🏁</h1>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
                Game {game.game_code}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Players ({game.players.length}/{game.max_players})</h3>
                  <div className="space-y-2">
                    {game.players.map((player, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-100 rounded">
                        <div className="text-2xl">
                          {player.email === game.host_email ? "👑" : "🎮"}
                        </div>
                        <span className="font-medium">{player.name}</span>
                        {player.email === user.email && (
                          <span className="text-blue-600 text-sm">(You)</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4">Game Rules</h3>
                  <ul className="space-y-1 text-gray-600">
                    <li>• 20 times table questions</li>
                    <li>• 10 seconds per question</li>
                    <li>• Faster answers = more points</li>
                    <li>• First to finish wins!</li>
                  </ul>
                </div>
              </div>
              
              {isHost && (
                <div className="mt-6 text-center">
                  <Button 
                    onClick={startGame}
                    size="lg"
                    className="text-xl px-8 py-4"
                    disabled={game.players.length < 2}
                  >
                    {game.players.length < 2 ? "Waiting for players..." : "Start Race!"}
                  </Button>
                </div>
              )}
              
              {!isHost && (
                <div className="mt-6 text-center">
                  <p className="text-gray-600">Waiting for host to start the game...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameFinished) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Race Complete! 🏁</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-6xl">🏆</div>
                
                <div>
                  <div className="text-2xl font-bold text-green-600 mb-2">Your Score: {myScore}</div>
                  <div className="text-gray-600">Great job completing the race!</div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Link to={createPageUrl("Park")}>
                    <Button>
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
          <div className="text-center">
            <h2 className="text-xl font-bold text-white">Multiplayer Race</h2>
            <div className="text-white/80">Question {questionIndex + 1} of 20</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{myScore}</div>
            <div className="text-sm text-white/80">Your Score</div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress value={(questionIndex / 20) * 100} className="mb-6" />

        {/* Timer */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center gap-4">
              <Clock className="w-8 h-8 text-red-500" />
              <div className={`text-3xl font-bold ${timeLeft <= 3 ? 'text-red-500 animate-pulse' : 'text-blue-600'}`}>
                {timeLeft}s
              </div>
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