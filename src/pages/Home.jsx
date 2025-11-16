
import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { User } from "@/api/entities";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Target,
  X,
  Star,
  Trophy,
  Play,
  Users,
  Gamepad2,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [player, setPlayer] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializePlayer();
  }, []);

  const initializePlayer = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      const players = await Player.filter({ created_by: currentUser.email });
      if (players.length > 0) {
        setPlayer(players[0]);
      }
    } catch (error) {
      console.error("Error initializing player:", error);
    }
    setLoading(false);
  };

  const createNewPlayer = async () => {
    try {
      const newPlayer = await Player.create({
        name: user.full_name || "Math Star",
        total_score: 0,
        current_level: 1,
        badges: [],
        games_completed: []
      });
      setPlayer(newPlayer);
    } catch (error) {
      console.error("Error creating player:", error);
    }
  };

  const games = [
    {
      id: 1,
      title: "0 Times Tables",
      description: "Master the 0 times table - the easiest one!",
      icon: X,
      color: "from-gray-500 to-gray-600",
      page: "TimesTablesGame",
      difficulty: "Super Easy",
      table: 0
    },
    {
      id: 2,
      title: "1 Times Tables",
      description: "Learn the 1 times table - everything stays the same!",
      icon: X,
      color: "from-blue-500 to-blue-600",
      page: "TimesTablesGame",
      difficulty: "Easy",
      table: 1
    },
    {
      id: 3,
      title: "2 Times Tables",
      description: "Double your numbers with 2 times table",
      icon: X,
      color: "from-green-500 to-green-600",
      page: "TimesTablesGame",
      difficulty: "Easy",
      table: 2
    },
    {
      id: 4,
      title: "3 Times Tables",
      description: "Triple the fun with 3 times table",
      icon: X,
      color: "from-yellow-500 to-yellow-600",
      page: "TimesTablesGame",
      difficulty: "Easy",
      table: 3
    },
    {
      id: 5,
      title: "4 Times Tables",
      description: "Four times the challenge!",
      icon: X,
      color: "from-orange-500 to-orange-600",
      page: "TimesTablesGame",
      difficulty: "Medium",
      table: 4
    },
    {
      id: 6,
      title: "5 Times Tables",
      description: "Count by fives - always ends in 0 or 5!",
      icon: X,
      color: "from-red-500 to-red-600",
      page: "TimesTablesGame",
      difficulty: "Medium",
      table: 5
    },
    {
      id: 7,
      title: "6 Times Tables",
      description: "Six times the math power!",
      icon: X,
      color: "from-purple-500 to-purple-600",
      page: "TimesTablesGame",
      difficulty: "Medium",
      table: 6
    },
    {
      id: 8,
      title: "7 Times Tables",
      description: "Lucky number 7 times table",
      icon: X,
      color: "from-pink-500 to-pink-600",
      page: "TimesTablesGame",
      difficulty: "Medium",
      table: 7
    },
    {
      id: 9,
      title: "8 Times Tables",
      description: "Eight times the adventure!",
      icon: X,
      color: "from-indigo-500 to-indigo-600",
      page: "TimesTablesGame",
      difficulty: "Hard",
      table: 8
    },
    {
      id: 10,
      title: "9 Times Tables",
      description: "Nine times table - digit sum is always 9!",
      icon: X,
      color: "from-teal-500 to-teal-600",
      page: "TimesTablesGame",
      difficulty: "Hard",
      table: 9
    },
    {
      id: 11,
      title: "10 Times Tables",
      description: "Easy tens - just add a zero!",
      icon: X,
      color: "from-cyan-500 to-cyan-600",
      page: "TimesTablesGame",
      difficulty: "Easy",
      table: 10
    },
    {
      id: 12,
      title: "11 Times Tables",
      description: "Eleven times table - double digits!",
      icon: X,
      color: "from-lime-500 to-lime-600",
      page: "TimesTablesGame",
      difficulty: "Hard",
      table: 11
    },
    {
      id: 13,
      title: "12 Times Tables",
      description: "The ultimate challenge - 12 times table!",
      icon: X,
      color: "from-emerald-500 to-emerald-600",
      page: "TimesTablesGame",
      difficulty: "Super Hard",
      table: 12
    },
    {
      id: 14,
      title: "Mixed Times Tables",
      description: "Random times tables - test all your skills!",
      icon: Target,
      color: "from-violet-500 to-violet-600",
      page: "TimesTablesGame",
      difficulty: "Challenge",
      table: "mixed"
    },
    {
      id: 15,
      title: "➕ Addition Challenge",
      description: "Practice addition with fun challenges!",
      icon: Target,
      color: "from-green-500 to-emerald-500",
      page: "AdditionGame",
      difficulty: "Math"
    },
    {
      id: 16,
      title: "➗ Division Challenge",
      description: "Master division with exciting puzzles!",
      icon: Target,
      color: "from-teal-500 to-cyan-500",
      page: "DivisionGame",
      difficulty: "Math"
    },
    {
      id: 17,
      title: "➖ Subtraction Challenge",
      description: "Practice subtraction skills!",
      icon: Target,
      color: "from-red-500 to-pink-500",
      page: "SubtractionGame",
      difficulty: "Math"
    },
    {
      id: 18,
      title: "⚡ Speed Mode",
      description: "Answer times tables as fast as possible!",
      icon: Zap,
      color: "from-red-500 to-orange-500",
      page: "SpeedTimesTablesGame",
      difficulty: "Speed",
      table: "mixed"
    },
    {
      id: 19,
      title: "🏫 Join Classroom",
      description: "Join a class and compete with friends!",
      icon: Users,
      color: "from-blue-600 to-purple-600",
      page: "ClassRoom",
      difficulty: "Social"
    },
    {
      id: 20,
      title: "🌳 Math Park",
      description: "Multiplayer games, avatars & frame shop!",
      icon: Gamepad2,
      color: "from-green-600 to-blue-600",
      page: "Park",
      difficulty: "Multiplayer"
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!player && user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Welcome to Cool Maths!</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-6">
                Ready to start your math adventure? Let's create your player profile!
              </p>
              <Button onClick={createNewPlayer} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                <Star className="w-5 h-5 mr-2" />
                Start Playing!
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Player Welcome */}
      {player && (
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">
            Welcome back, {player.name}! 🎉
          </h2>
          <div className="flex justify-center items-center gap-6 text-white">
            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-300" />
              <span className="text-xl font-semibold">{player.total_score} Points</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-300" />
              <span className="text-xl font-semibold">Level {player.current_level}</span>
            </div>
          </div>
        </div>
      )}

      {/* Game Levels Grid */}
      <div className="max-w-7xl mx-auto">
        <h3 className="text-3xl font-bold text-white text-center mb-8">
          Choose Your Math Adventure! 🎮
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {games.map((game) => {
            const Icon = game.icon;

            return (
              <Card
                key={game.id}
                className="overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <CardHeader className={`bg-gradient-to-r ${game.color} text-white`}>
                  <div className="flex items-center justify-between">
                    <Icon className="w-8 h-8" />
                    <Badge variant="secondary" className="bg-white/20 text-white">
                      {game.table !== undefined && game.table !== "mixed" ? `${game.table}x` : game.difficulty}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{game.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <p className="text-gray-600 mb-4 text-sm">{game.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={
                      game.difficulty === "Super Easy" || game.difficulty === "Easy" ? "default" :
                        game.difficulty === "Medium" || game.difficulty === "Speed" || game.difficulty === "Math" ? "secondary" :
                          "destructive"
                    }>
                      {game.difficulty}
                    </Badge>
                    <Link to={createPageUrl(game.page) + (game.table !== undefined && game.table !== "mixed" ? `?table=${game.table}` : "")}>
                      <Button className={`bg-gradient-to-r ${game.color} hover:opacity-90 text-sm px-4 py-2`}>
                        <Play className="w-4 h-4 mr-2" />
                        {game.page === "ClassRoom" ? "Join" : game.page === "Park" ? "Enter" : "Play"}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
