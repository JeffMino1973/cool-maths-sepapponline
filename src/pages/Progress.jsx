import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { GameScore } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Trophy, Star, Target, Zap, Award } from "lucide-react";

export default function Progress() {
  const [player, setPlayer] = useState(null);
  const [gameScores, setGameScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const user = await User.me();
      const players = await Player.filter({ created_by: user.email });
      if (players.length > 0) {
        setPlayer(players[0]);
      }
      
      const scores = await GameScore.filter({ created_by: user.email }, "-created_date");
      setGameScores(scores);
    } catch (error) {
      console.error("Error loading progress:", error);
    }
    setLoading(false);
  };

  const getGameStats = () => {
    const stats = {
      totalGames: gameScores.length,
      totalScore: gameScores.reduce((sum, score) => sum + score.score, 0),
      averageAccuracy: gameScores.length > 0 
        ? Math.round((gameScores.reduce((sum, score) => sum + (score.correct_answers / score.total_questions * 100), 0) / gameScores.length))
        : 0,
      bestStreak: Math.max(0, ...gameScores.map(score => score.correct_answers))
    };
    return stats;
  };

  const getBadges = () => {
    const stats = getGameStats();
    const badges = [];
    
    if (stats.totalGames >= 5) badges.push({ name: "Game Explorer", icon: Target, color: "bg-blue-500" });
    if (stats.totalGames >= 15) badges.push({ name: "Math Warrior", icon: Trophy, color: "bg-purple-500" });
    if (stats.averageAccuracy >= 80) badges.push({ name: "Accuracy Master", icon: Star, color: "bg-yellow-500" });
    if (stats.totalScore >= 500) badges.push({ name: "Point Collector", icon: Zap, color: "bg-green-500" });
    if (stats.averageAccuracy >= 95) badges.push({ name: "Perfect Player", icon: Award, color: "bg-pink-500" });
    
    return badges;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>No Player Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Please start playing some games first!</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = getGameStats();
  const badges = getBadges();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          {player.name}'s Progress 📊
        </h1>
        <p className="text-white/80 text-lg">Track your math journey and achievements!</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="text-center">
          <CardHeader>
            <Trophy className="w-8 h-8 mx-auto text-yellow-500" />
            <CardTitle className="text-2xl font-bold">{stats.totalScore}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Total Points</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <Target className="w-8 h-8 mx-auto text-blue-500" />
            <CardTitle className="text-2xl font-bold">{stats.totalGames}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Games Played</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <Star className="w-8 h-8 mx-auto text-purple-500" />
            <CardTitle className="text-2xl font-bold">{stats.averageAccuracy}%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Average Accuracy</p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <Zap className="w-8 h-8 mx-auto text-green-500" />
            <CardTitle className="text-2xl font-bold">{player.current_level}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Current Level</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress to Next Level */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-6 h-6 text-yellow-500" />
            Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-2 flex justify-between">
            <span>Level {player.current_level}</span>
            <span>{stats.totalScore}/1000 points to next level</span>
          </div>
          <ProgressBar value={Math.min(100, (stats.totalScore % 1000) / 10)} className="h-3" />
        </CardContent>
      </Card>

      {/* Badges */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-6 h-6 text-purple-500" />
            Achievements & Badges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {badges.map((badge, index) => {
              const Icon = badge.icon;
              return (
                <div key={index} className="text-center">
                  <div className={`w-16 h-16 ${badge.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {badge.name}
                  </Badge>
                </div>
              );
            })}
            {badges.length === 0 && (
              <p className="text-gray-500 col-span-full text-center">
                Keep playing to earn your first badge! 🏆
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Games */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-blue-500" />
            Recent Game Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {gameScores.slice(0, 10).map((score) => (
              <div key={score.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-semibold capitalize">
                    {score.game_type.replace(/_/g, ' ')} - Level {score.level}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {score.correct_answers}/{score.total_questions} correct ({Math.round(score.correct_answers/score.total_questions*100)}%)
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">+{score.score} pts</div>
                  <div className="text-sm text-gray-500">{score.time_taken}s</div>
                </div>
              </div>
            ))}
            {gameScores.length === 0 && (
              <p className="text-gray-500 text-center py-8">
                No games played yet. Start your math adventure! 🚀
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}