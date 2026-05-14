import React, { useState, useEffect } from 'react';
import SettingsScreen from './components/SettingsScreen';
import StoryInit from './components/StoryInit';
import StoryWriter from './components/StoryWriter';
import { Settings as SettingsIcon, BookOpen, Clock } from 'lucide-react';

function App() {
  const [screen, setScreen] = useState('home'); 
  const [settings, setSettings] = useState({ geminiKey: '', groqKey: '' });
  const [currentStory, setCurrentStory] = useState(null);
  const [savedStories, setSavedStories] = useState([]);

  useEffect(() => {
    window.electron.getSettings().then(s => s && setSettings(s));
    loadStories();
  }, [screen]);

  const loadStories = async () => {
    const stories = await window.electron.loadStories();
    setSavedStories(stories.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  const startNewStory = () => {
    if (!settings.geminiKey && !settings.groqKey) {
      alert("Please configure API keys in settings first.");
      setScreen('settings');
      return;
    }
    setScreen('init');
  };

  const handleInitStory = (storyData) => {
    const newStory = {
      ...storyData,
      chapters: [],
      currentChapterNum: 1,
      createdAt: new Date().toISOString(),
      id: Date.now().toString()
    };
    setCurrentStory(newStory);
    setScreen('writing');
    
    window.electron.saveStory({
        filename: `${newStory.id}.json`,
        content: newStory
    });
  };

  const openStory = (story) => {
    setCurrentStory(story);
    setScreen('writing');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {screen === 'home' && (
        <div className="max-w-6xl mx-auto p-12 flex flex-col min-h-screen">
          <div className="flex justify-between items-center mb-16">
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tighter">STORYSMITH</h1>
              <p className="text-gray-500 font-light">Your AI Writing Studio</p>
            </div>
            <button
              onClick={() => setScreen('settings')}
              className="p-3 hover:bg-gray-200 rounded-full transition-colors"
            >
              <SettingsIcon size={24} />
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1">
                <button
                onClick={startNewStory}
                className="w-full group p-12 bg-black text-white rounded-3xl hover:bg-gray-800 transition-all flex flex-col items-center gap-6 shadow-2xl"
                >
                <div className="p-5 bg-white/10 rounded-full group-hover:scale-110 transition-transform">
                    <BookOpen size={48} />
                </div>
                <span className="text-2xl font-bold">New Story</span>
                </button>
            </div>

            <div className="lg:col-span-2 space-y-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Clock size={20} className="text-gray-400" /> Recent Stories
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedStories.length === 0 ? (
                        <div className="col-span-2 py-12 text-center border-2 border-dashed rounded-2xl text-gray-400">
                            No stories yet. Start writing your first masterpiece!
                        </div>
                    ) : (
                        savedStories.map(s => (
                            <div 
                                key={s.id}
                                onClick={() => openStory(s)}
                                className="p-6 bg-white border border-gray-100 rounded-2xl hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group"
                            >
                                <h3 className="font-bold text-lg mb-1 group-hover:text-blue-600 truncate">{s.title}</h3>
                                <p className="text-sm text-gray-400 mb-4">{s.genre} • {s.chapters.length} Chapters</p>
                                <div className="text-xs text-gray-300">Created {new Date(s.createdAt).toLocaleDateString()}</div>
                            </div>
                        ))
                    )}
                </div>
            </div>
          </div>
        </div>
      )}

      {screen === 'settings' && <SettingsScreen onBack={() => setScreen('home')} />}
      
      {screen === 'init' && (
        <StoryInit 
          settings={settings} 
          onContinue={handleInitStory} 
        />
      )}

      {screen === 'writing' && (
        <StoryWriter 
          story={currentStory} 
          settings={settings}
          onExit={() => setScreen('home')}
        />
      )}
    </div>
  );
}

export default App;
