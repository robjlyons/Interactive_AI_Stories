import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { generateWithAI } from '../utils/ai';

export default function StoryInit({ onContinue, settings }) {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [storyInfo, setStoryInfo] = useState(null);

  const handleInit = async () => {
    if (!title) return;
    setLoading(true);
    try {
      const prompt = `Given the story title "${title}", generate a genre and a brief plot outline (2-3 sentences). 
      Format your response as a JSON object with "genre" and "plot" keys.
      Example: {"genre": "Sci-Fi", "plot": "A lonely robot on Mars discover a mysterious signal from Earth."}`;
      
      const response = await generateWithAI(prompt, settings);
      const jsonStr = response.match(/\{[\s\S]*\}/)?.[0] || response;
      const parsed = JSON.parse(jsonStr);
      setStoryInfo(parsed);
    } catch (error) {
      console.error(error);
      alert("Failed to initialize story. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  if (storyInfo) {
    return (
      <div className="max-w-3xl mx-auto p-12 space-y-12 animate-fade-in">
        <div className="space-y-2">
            <h2 className="text-4xl font-black tracking-tighter italic">"{title}"</h2>
            <p className="text-gray-400">Refine the foundations of your story.</p>
        </div>
        
        <div className="space-y-8 bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
            <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400">Genre</label>
                <input
                    type="text"
                    value={storyInfo.genre}
                    onChange={(e) => setStoryInfo({ ...storyInfo, genre: e.target.value })}
                    className="w-full text-2xl font-bold bg-transparent border-b-2 border-gray-100 focus:border-blue-500 focus:outline-none py-2 transition-all"
                />
            </div>
            <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400">Plot Outline</label>
                <textarea
                    value={storyInfo.plot}
                    onChange={(e) => setStoryInfo({ ...storyInfo, plot: e.target.value })}
                    className="w-full text-lg text-gray-600 bg-gray-50 p-6 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 focus:outline-none h-48 resize-none transition-all leading-relaxed"
                />
            </div>
            <button
                onClick={() => onContinue({ title, ...storyInfo })}
                className="w-full bg-blue-600 text-white py-5 px-4 rounded-2xl hover:bg-blue-700 transition-all font-bold text-xl flex items-center justify-center gap-3 shadow-lg hover:shadow-blue-200"
            >
                Begin Chapter 1 <ArrowRight size={24} />
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-8 flex flex-col items-center justify-center min-h-[80vh] space-y-12 animate-fade-in">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black tracking-tighter">Every epic starts with a name.</h1>
        <p className="text-xl text-gray-400 font-light">What shall we call your story?</p>
      </div>
      
      <div className="w-full space-y-8">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a compelling title..."
          autoFocus
          className="w-full p-6 text-4xl font-bold border-b-4 border-gray-100 focus:border-black focus:outline-none bg-transparent transition-all text-center placeholder:text-gray-100"
        />
        <button
          disabled={!title || loading}
          onClick={handleInit}
          className="w-full bg-black text-white py-6 rounded-2xl text-xl font-bold hover:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-400 flex items-center justify-center gap-3 transition-all shadow-2xl"
        >
          {loading ? <Loader2 className="animate-spin" size={28} /> : <Sparkles size={28} />}
          {loading ? 'Consulting the Muse...' : 'Ignite the Story'}
        </button>
      </div>
    </div>
  );
}
