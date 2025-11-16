import Layout from "./Layout.jsx";

import Home from "./Home";

import Progress from "./Progress";

import TimesTablesGame from "./TimesTablesGame";

import CircleMathGame from "./CircleMathGame";

import DirectionGame from "./DirectionGame";

import AdditionGame from "./AdditionGame";

import SubtractionGame from "./SubtractionGame";

import DivisionGame from "./DivisionGame";

import ClassRoom from "./ClassRoom";

import Park from "./Park";

import TimedTimesTablesGame from "./TimedTimesTablesGame";

import MultiplayerRace from "./MultiplayerRace";

import Shop from "./Shop";

import SpeedTimesTablesGame from "./SpeedTimesTablesGame";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Progress: Progress,
    
    TimesTablesGame: TimesTablesGame,
    
    CircleMathGame: CircleMathGame,
    
    DirectionGame: DirectionGame,
    
    AdditionGame: AdditionGame,
    
    SubtractionGame: SubtractionGame,
    
    DivisionGame: DivisionGame,
    
    ClassRoom: ClassRoom,
    
    Park: Park,
    
    TimedTimesTablesGame: TimedTimesTablesGame,
    
    MultiplayerRace: MultiplayerRace,
    
    Shop: Shop,
    
    SpeedTimesTablesGame: SpeedTimesTablesGame,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Progress" element={<Progress />} />
                
                <Route path="/TimesTablesGame" element={<TimesTablesGame />} />
                
                <Route path="/CircleMathGame" element={<CircleMathGame />} />
                
                <Route path="/DirectionGame" element={<DirectionGame />} />
                
                <Route path="/AdditionGame" element={<AdditionGame />} />
                
                <Route path="/SubtractionGame" element={<SubtractionGame />} />
                
                <Route path="/DivisionGame" element={<DivisionGame />} />
                
                <Route path="/ClassRoom" element={<ClassRoom />} />
                
                <Route path="/Park" element={<Park />} />
                
                <Route path="/TimedTimesTablesGame" element={<TimedTimesTablesGame />} />
                
                <Route path="/MultiplayerRace" element={<MultiplayerRace />} />
                
                <Route path="/Shop" element={<Shop />} />
                
                <Route path="/SpeedTimesTablesGame" element={<SpeedTimesTablesGame />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}