import React, { useState, useEffect } from "react";
import { Player } from "@/api/entities";
import { PlayerAvatar } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Shop() {
  const [user, setUser] = useState(null);
  const [player, setPlayer] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("basic");

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      const players = await Player.filter({ created_by: currentUser.email });
      if (players.length > 0) {
        setPlayer(players[0]);
      }
      
      const avatars = await PlayerAvatar.filter({ player_email: currentUser.email });
      if (avatars.length > 0) {
        setAvatar(avatars[0]);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  // Generate 100 frames across different categories
  const frameCategories = {
    basic: {
      name: "Basic Frames",
      icon: "🖼️",
      frames: Array.from({length: 15}, (_, i) => ({
        id: `basic_${i}`,
        name: `Basic Frame ${i + 1}`,
        cost: i * 25,
        emoji: ["⬜", "🟦", "🟩", "🟥", "🟪", "🟧", "🟨", "⬛", "🟫", "🔲", "🔳", "◼️", "◻️", "🔶", "🔷"][i] || "⬜"
      }))
    },
    nature: {
      name: "Nature Frames",
      icon: "🌿", 
      frames: Array.from({length: 20}, (_, i) => ({
        id: `nature_${i}`,
        name: `Nature Frame ${i + 1}`,
        cost: 100 + (i * 25),
        emoji: ["🌲", "🌊", "🏔️", "🏜️", "🦋", "🌌", "🌋", "🐠", "🌺", "❄️", "🌸", "🍃", "🌿", "🌾", "🍀", "🌳", "🌴", "🌵", "🌼", "🌻"][i] || "🌲"
      }))
    },
    space: {
      name: "Space Frames", 
      icon: "🚀",
      frames: Array.from({length: 15}, (_, i) => ({
        id: `space_${i}`,
        name: `Space Frame ${i + 1}`,
        cost: 200 + (i * 50),
        emoji: ["⭐", "🌌", "🌠", "🪐", "☄️", "🌙", "☀️", "🕳️", "🚀", "👽", "🛸", "🌍", "🌎", "🌏", "🔭"][i] || "⭐"
      }))
    },
    fantasy: {
      name: "Fantasy Frames",
      icon: "🧙‍♂️",
      frames: Array.from({length: 15}, (_, i) => ({
        id: `fantasy_${i}`,
        name: `Fantasy Frame ${i + 1}`,
        cost: 300 + (i * 75),
        emoji: ["✨", "🐉", "🏰", "🦄", "🔥", "💎", "🧙‍♂️", "🧚‍♀️", "💰", "🧪", "⚔️", "🛡️", "👑", "🔮", "🗝️"][i] || "✨"
      }))
    },
    legendary: {
      name: "Legendary Frames",
      icon: "👑",
      frames: Array.from({length: 10}, (_, i) => ({
        id: `legendary_${i}`,
        name: `Legendary Frame ${i + 1}`,
        cost: 1000 + (i * 500),
        emoji: ["🌈", "🥇", "💎", "⚪", "🌌", "♾️", "🏆", "🎓", "⚡", "👑"][i] || "🌈"
      }))
    },
    animals: {
      name: "Animal Frames",
      icon: "🐾",
      frames: Array.from({length: 15}, (_, i) => ({
        id: `animal_${i}`,
        name: `Animal Frame ${i + 1}`,
        cost: 150 + (i * 25),
        emoji: ["🐱", "🐶", "🐼", "🦁", "🐯", "🐘", "🐧", "🦉", "🦊", "🦈", "🐸", "🐨", "🦒", "🦓", "🐙"][i] || "🐱"
      }))
    },
    food: {
      name: "Food Frames",
      icon: "🍕",
      frames: Array.from({length: 10}, (_, i) => ({
        id: `food_${i}`,
        name: `Food Frame ${i + 1}`,
        cost: 100 + (i * 25),
        emoji: ["🍕", "🍔", "🎂", "🍦", "🍩", "🍎", "🍌", "🍉", "🍣", "🌮"][i] || "🍕"
      }))
    }
  };

  const buyFrame = async (frameId, cost) => {
    if (!player || !avatar || player.total_score < cost) {
      alert("Not enough points!");
      return;
    }
    
    if ((avatar.owned_frames || []).includes(frameId)) {
      alert("You already own this frame!");
      return;
    }
    
    try {
      await Player.update(player.id, {
        total_score: player.total_score - cost
      });
      
      await PlayerAvatar.update(avatar.id, {
        owned_frames: [...(avatar.owned_frames || []), frameId],
        frame: frameId
      });
      
      await loadUserData();
      alert("Frame purchased successfully!");
    } catch (error) {
      console.error("Error buying frame:", error);
    }
  };

  const selectFrame = async (frameId) => {
    if (!(avatar.owned_frames || []).includes(frameId)) {
      alert("You don't own this frame!");
      return;
    }
    
    try {
      await PlayerAvatar.update(avatar.id, { frame: frameId });
      setAvatar({ ...avatar, frame: frameId });
    } catch (error) {
      console.error("Error selecting frame:", error);
    }
  };

  if (!user || !player || !avatar) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl("Park")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white">Frame Shop 🛍️</h1>
          <div className="ml-auto flex items-center gap-2">
            <div className="bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full font-bold">
              💰 {player.total_score} Points
            </div>
          </div>
        </div>

        {/* Category Navigation */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {Object.entries(frameCategories).map(([key, category]) => (
              <Button
                key={key}
                variant={selectedCategory === key ? "default" : "outline"}
                onClick={() => setSelectedCategory(key)}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                <span>{category.icon}</span>
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Frames Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {frameCategories[selectedCategory].frames.map((frame) => {
            const owned = (avatar.owned_frames || []).includes(frame.id);
            const equipped = avatar.frame === frame.id;
            const canAfford = player.total_score >= frame.cost;
            
            return (
              <Card key={frame.id} className={`overflow-hidden ${equipped ? 'ring-2 ring-blue-500' : ''}`}>
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">{frame.emoji}</div>
                  <h3 className="font-semibold mb-1">{frame.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{frame.cost} points</p>
                  
                  {equipped ? (
                    <Badge className="w-full bg-blue-500">Equipped</Badge>
                  ) : owned ? (
                    <Button 
                      onClick={() => selectFrame(frame.id)}
                      className="w-full"
                      variant="outline"
                    >
                      Equip
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => buyFrame(frame.id, frame.cost)}
                      className="w-full"
                      disabled={!canAfford}
                      variant={canAfford ? "default" : "outline"}
                    >
                      {canAfford ? `Buy ${frame.cost}💰` : "Not enough points"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}