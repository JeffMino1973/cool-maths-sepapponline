

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { BrainCircuit, Trophy, User, Home, Gamepad2 } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-4 border-yellow-400">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl("Home")} className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform duration-300">
                <BrainCircuit className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Cool Maths!
              </h1>
            </Link>
            
            <nav className="hidden md:flex items-center gap-6">
              <Link 
                to={createPageUrl("Home")} 
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                  location.pathname === createPageUrl("Home") 
                    ? "bg-blue-500 text-white" 
                    : "text-gray-700 hover:bg-blue-100"
                }`}
              >
                <Home className="w-5 h-5" />
                Home
              </Link>
              <Link 
                to={createPageUrl("Progress")} 
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                  location.pathname === createPageUrl("Progress") 
                    ? "bg-purple-500 text-white" 
                    : "text-gray-700 hover:bg-purple-100"
                }`}
              >
                <Trophy className="w-5 h-5" />
                Progress
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-white/90 backdrop-blur-sm border-b border-gray-200">
        <div className="flex justify-around py-2">
          <Link 
            to={createPageUrl("Home")} 
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
              location.pathname === createPageUrl("Home") 
                ? "bg-blue-500 text-white" 
                : "text-gray-600"
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-xs">Home</span>
          </Link>
          <Link 
            to={createPageUrl("Progress")} 
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
              location.pathname === createPageUrl("Progress") 
                ? "bg-purple-500 text-white" 
                : "text-gray-600"
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-xs">Progress</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-120px)]">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/90 backdrop-blur-sm border-t border-gray-200 py-4">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-gray-600">Keep practicing and have fun with math! 🎯✨</p>
        </div>
      </footer>
    </div>
  );
}

