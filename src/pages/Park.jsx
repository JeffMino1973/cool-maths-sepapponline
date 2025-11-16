
import React, { useState, useEffect } from "react";
import { MultiplayerGame } from "@/api/entities";
import { PlayerAvatar } from "@/api/entities";
import { Player } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Zap, Users, Trophy, Settings, ShoppingBag, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Park() {
  const [user, setUser] = useState(null);
  const [player, setPlayer] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [availableGames, setAvailableGames] = useState([]);
  const [showAvatarCustomizer, setShowAvatarCustomizer] = useState(false);
  const [showUsernameEditor, setShowUsernameEditor] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [classCode, setClassCode] = useState(null);

  // Effect to read class code from URL on initial mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('class');
    if (code) {
      setClassCode(code);
    }
  }, []);

  // loadAvatar is kept outside as it's called from other places besides initial load
  const loadAvatar = async (userEmail) => {
    try {
      const avatars = await PlayerAvatar.filter({ player_email: userEmail });
      if (avatars.length > 0) {
        setAvatar(avatars[0]);
        setNewUsername(avatars[0].username || "");
      } else {
        // Create default avatar
        const newAvatar = await PlayerAvatar.create({
          player_email: userEmail,
          avatar_color: "blue",
          hat: "none",
          expression: "happy",
          frame: "basic_0", // Changed from "basic"
          owned_frames: ["basic_0"], // Changed from "basic"
          username: ""
        });
        setAvatar(newAvatar);
      }
    } catch (error) {
      console.error("Error loading avatar:", error);
    }
  };

  const loadAvailableGames = async () => {
    try {
      // RLS: If in a class park, only show games for that class. Otherwise, show public games.
      const filter = { status: "waiting" };
      if (classCode) {
        filter.class_code = classCode;
      } else {
        filter.class_code = null; // Explicitly filter for public games
      }
      const games = await MultiplayerGame.filter(filter);
      setAvailableGames(games);
    } catch (error) {
      console.error("Error loading games:", error);
    }
  };

  // Main data loading effect, depends on classCode
  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        
        const players = await Player.filter({ created_by: currentUser.email });
        if (players.length > 0) {
          setPlayer(players[0]);
        }
        
        // loadAvatar is stable as its dependencies (setters, imported entities) are stable
        await loadAvatar(currentUser.email);
        await loadAvailableGames(); // Call loadAvailableGames after classCode is determined
      } catch (error) {
        console.error("Error loading data:", error);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classCode]); // Dependency array means this effect re-runs if classCode changes

  const createMultiplayerGame = async (gameType) => { // Added gameType parameter
    if (!user) return;
    
    try {
      const gameCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const newGame = await MultiplayerGame.create({
        game_code: gameCode,
        game_type: gameType, // Use the passed gameType
        host_email: user.email,
        class_code: classCode, // Associate with class if in a class park
        players: [{
          email: user.email,
          name: avatar?.username || user.full_name,
          score: 0,
          finished: false
        }],
        status: "waiting"
      });
      
      // Navigate to multiplayer game
      window.location.href = createPageUrl("MultiplayerRace") + `?game=${gameCode}`;
    } catch (error) {
      console.error("Error creating game:", error);
    }
  };

  const joinGame = async (gameCode) => {
    if (!user) return;
    
    try {
      const games = await MultiplayerGame.filter({ game_code: gameCode });
      if (games.length === 0) return;
      
      const game = games[0];
      if (game.players.length >= game.max_players) {
        alert("Game is full!");
        return;
      }
      
      const updatedPlayers = [...game.players, {
        email: user.email,
        name: avatar?.username || user.full_name,
        score: 0,
        finished: false
      }];
      
      await MultiplayerGame.update(game.id, {
        players: updatedPlayers
      });
      
      // Navigate to multiplayer game
      window.location.href = createPageUrl("MultiplayerRace") + `?game=${gameCode}`;
    } catch (error) {
      console.error("Error joining game:", error);
    }
  };

  const saveUsername = async () => {
    if (!avatar || !newUsername.trim()) return;
    
    try {
      await PlayerAvatar.update(avatar.id, { username: newUsername.trim() });
      setAvatar({ ...avatar, username: newUsername.trim() });
      setShowUsernameEditor(false);
    } catch (error) {
      console.error("Error saving username:", error);
    }
  };

  // Defined outside getAvatarEmoji for reusability and consistency
  const ALL_EXPRESSIONS_MAP = {
    happy: "😊", cool: "😎", surprised: "😮", focused: "🤔", excited: "🤩", sleepy: "😴",
    angry: "😠", sad: "😢", confused: "😕", shocked: "😱", winking: "😉", laughing: "😂",
    crying: "😭", smiling: "😄", frowning: "😞", neutral: "😐", pleased: "😌", annoyed: "😤",
    worried: "😟", confident: "😏", shy: "😳", proud: "😤", embarrassed: "😅", curious: "🤨",
    bored: "😑", amazed: "😍", disgusted: "🤢", fearful: "😨", hopeful: "🤗", disappointed: "😔",
    grateful: "🥰", jealous: "😒", lonely: "😪", nostalgic: "🥺", optimistic: "😇", pessimistic: "😞",
    relaxed: "😌", stressed: "😰", determined: "😤", doubtful: "🤔", enthusiastic: "🤗", frustrated: "😫",
    guilty: "😳", innocent: "😇", inspired: "✨", overwhelmed: "🤯", peaceful: "😇", restless: "😣",
    satisfied: "😊", suspicious: "🤨", thoughtful: "🤔", uncomfortable: "😬", victorious: "🥳", wise: "🧐",
    youthful: "😄", zestful: "🤗", adventurous: "🤠", brave: "💪", calm: "😌", daring: "😈",
    energetic: "⚡", friendly: "😊", gentle: "😇", honest: "😊", imaginative: "💭", joyful: "😂",
    kind: "🥰", loving: "❤️", mischievous: "😈", noble: "👑", outgoing: "😄", patient: "😌",
    quiet: "🤫", rebellious: "😈", serious: "😐", tender: "🥰", understanding: "🤗", vivacious: "🌟",
    witty: "😏", xenial: "🤝", yearning: "🥺", zealous: "🔥", artistic: "🎨", bold: "💪",
    creative: "💡", dynamic: "⚡", elegant: "💃", fierce: "🔥", graceful: "🦢", heroic: "🦸",
    intelligent: "🧠", jovial: "😄", keen: "👁️", lively: "🎉", majestic: "👑", mysterious: "🕵️",
    nurturing: "🤱", playful: "🎭", quirky: "🤪", radiant: "✨", serene: "🧘", triumphant: "🏆",
    unique: "🌟", vibrant: "🌈", wonderful: "🌟", extraordinary: "⭐", zany: "🤪", kitten: "🐱"
  };

  const ALL_HATS_MAP = {
    none: "", cap: "🧢", crown: "👑", wizard: "🧙‍♂️", ninja: "🥷", baseball: "⚾", beanie: "🎿",
    beret: "👩‍🎨", cowboy: "🤠", fedora: "🕵️", helmet: "⛑️", pirate: "🏴‍☠️", tophat: "🎩", viking: "⚔️",
    witch: "🧙‍♀️", chef: "👨‍🍳", graduate: "🎓", party: "🎉", santa: "🎅", sombrero: "🌮", turban: "👳",
    bandana: "🏴", bucket: "🪣", fisherman: "🎣", military: "🪖", police: "👮", safari: "🦁", ski: "⛷️",
    space: "👨‍🚀", surgeon: "👨‍⚕️", trucker: "🚛", winter: "❄️", firefighter: "👨‍🚒", construction: "👷",
    pilot: "✈️", sailor: "⚓", sheriff: "🤠", detective: "🕵️", explorer: "🗺️", adventure: "🏕️", magician: "🎭",
    clown: "🤡", superhero: "🦸", knight: "⚔️", samurai: "🗾", pharaoh: "🏺", roman: "🏛️", greek: "🏺",
    egyptian: "🐪", medieval: "🏰", steampunk: "⚙️", cyberpunk: "💾", futuristic: "🤖", retro: "📻",
    vintage: "📷", classic: "🎬", modern: "💻", hipster: "👓", punk: "🎸", goth: "🦇", emo: "🖤",
    rockstar: "🎸", artist: "🎨", musician: "🎵", dancer: "💃", athlete: "🏃", swimmer: "🏊",
    runner: "🏃", cyclist: "🚴", skater: "🛼", surfer: "🏄", snowboarder: "🏂", basketball: "🏀",
    football: "🏈", soccer: "⚽", tennis: "🎾", golf: "⛳", baseball_player: "⚾", hockey: "🏒",
    boxing: "🥊", karate: "🥋", judo: "🥋", fencing: "🤺", archery: "🏹", fishing: "🎣", hunting: "🦌",
    camping: "⛺", hiking: "🥾", mountain: "🏔️", desert: "🌵", jungle: "🌿", arctic: "🐧",
    space_helmet: "👨‍🚀", diving: "🤿", racing: "🏁", motorcycle: "🏍️", aviator: "✈️", train: "🚂",
    ship: "🚢", submarine: "🛟", tank: "🪖", robot: "🤖", alien: "👽", monster: "👹", dragon: "🐉",
    unicorn: "🦄", fairy: "🧚", angel: "👼", devil: "😈", vampire: "🧛", zombie: "🧟", ghost: "👻",
    skeleton: "💀", mummy: "🏺", werewolf: "🐺"
  };

  const getAvatarEmoji = (avatar) => {
    if (!avatar) return "😊";
    
    return ALL_EXPRESSIONS_MAP[avatar.expression] + (ALL_HATS_MAP[avatar.hat] || "");
  };

  const getFrameEmoji = (frameId) => {
    const frameMap = {
      basic_0: "⬜",
      blue_border: "🟦",
      green_border: "🟩",
      red_border: "🟥",
      purple_border: "🟪",
      forest: "🌲",
      ocean: "🌊",
      stars: "⭐",
      galaxy: "🌌",
      magic: "✨",
      dragon: "🐉",
      rainbow: "🌈",
      golden: "🥇",
      diamond: "💎"
    };
    return frameMap[frameId] || "⬜";
  };

  if (!user) {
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
          <Link to={createPageUrl(classCode ? "ClassRoom" : "Home")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white">{classCode ? `Class ${classCode} Park` : 'Public Math Park'} 🌳</h1>
          <div className="ml-auto">
            <Link to={createPageUrl("Shop")}>
              <Button className="bg-yellow-500 hover:bg-yellow-600">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Shop
              </Button>
            </Link>
          </div>
        </div>

        {/* Player Info */}
        <Card className="mb-6 relative overflow-hidden">
          <div className={`absolute inset-0 opacity-20 text-8xl flex items-center justify-center`}>
            {getFrameEmoji(avatar?.frame)}
          </div>
          <CardContent className="pt-6 relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-6xl">{getAvatarEmoji(avatar)}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">
                      {avatar?.username || user.full_name}
                    </h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowUsernameEditor(!showUsernameEditor)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-gray-600">
                    💰 {player?.total_score || 0} Points | Level {player?.current_level || 1}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => setShowAvatarCustomizer(!showAvatarCustomizer)}
              >
                <Settings className="w-4 h-4 mr-2" />
                Customize Avatar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Username Editor */}
        {showUsernameEditor && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Change Username</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Input
                  placeholder="Enter new username..."
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="flex-1"
                  maxLength="20"
                />
                <Button onClick={saveUsername}>Save</Button>
                <Button variant="outline" onClick={() => setShowUsernameEditor(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Avatar Customizer */}
        {showAvatarCustomizer && avatar && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Customize Your Avatar</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-96 overflow-y-auto">
                <div>
                  <label className="block text-sm font-medium mb-2">Expression (scroll to see all)</label>
                  <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                    {Object.keys(ALL_EXPRESSIONS_MAP).map((expr) => (
                      <Button
                        key={expr}
                        variant={avatar.expression === expr ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          PlayerAvatar.update(avatar.id, { expression: expr });
                          setAvatar({ ...avatar, expression: expr });
                        }}
                        title={expr}
                      >
                        {ALL_EXPRESSIONS_MAP[expr] || "😊"}
                      </Button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Hat (scroll to see all)</label>
                  <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                    {Object.keys(ALL_HATS_MAP).map((hatType) => (
                      <Button
                        key={hatType}
                        variant={avatar.hat === hatType ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          PlayerAvatar.update(avatar.id, { hat: hatType });
                          setAvatar({ ...avatar, hat: hatType });
                        }}
                        title={hatType}
                      >
                        {hatType === "none" ? "❌ No Hat" : ALL_HATS_MAP[hatType] || "🧢"}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Game Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-yellow-500" />
                Quick Race
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">{classCode ? 'Start a new race for your class!' : 'Start a new public race!'}</p>
              <div className="grid grid-cols-1 gap-3">
                <Button onClick={() => createMultiplayerGame("times_tables_race")} className="w-full">
                  Create Times Tables Race
                </Button>
                <Button onClick={() => createMultiplayerGame("addition_race")} className="w-full">
                  Create Addition Race
                </Button>
                <Button onClick={() => createMultiplayerGame("division_race")} className="w-full">
                  Create Division Race
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-500" />
                Practice Solo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Practice with timed challenges to hone your skills!</p>
              <div className="grid grid-cols-1 gap-3">
                <Link to={createPageUrl("TimedTimesTablesGame")}>
                  <Button variant="outline" className="w-full">
                    Times Tables
                  </Button>
                </Link>
                <Link to={createPageUrl("TimedAdditionGame")}>
                  <Button variant="outline" className="w-full">
                    Addition
                  </Button>
                </Link>
                <Link to={createPageUrl("TimedDivisionGame")}>
                  <Button variant="outline" className="w-full">
                    Division
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Available Games */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Join a Game 🎮</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableGames.map((game) => (
              <Card key={game.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    Game {game.game_code}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-2 capitalize">
                    Type: {game.game_type.replace(/_/g, ' ')}
                  </p>
                  <p className="text-gray-600 mb-2">
                    Players: {game.players.length}/{game.max_players}
                  </p>
                  <p className="text-gray-600 mb-4">
                    Host: {game.players[0]?.name || "Unknown"}
                  </p>
                  <Button 
                    onClick={() => joinGame(game.game_code)}
                    className="w-full"
                    disabled={game.players.length >= game.max_players}
                  >
                    {game.players.length >= game.max_players ? "Full" : "Join Game"}
                  </Button>
                </CardContent>
              </Card>
            ))}
            {availableGames.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-gray-600">No games available. Create one to start playing!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
