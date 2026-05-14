import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Check, Edit2, Save, Download, Home, Send, XCircle, ChevronDown } from 'lucide-react';
import { generateWithAI } from '../utils/ai';
import { exportToTxt, exportToPdf, exportToDocx } from '../utils/export';

export default function StoryWriter({ story: initialStory, settings, onExit }) {
  const [story, setStory] = useState(initialStory);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [editText, setEditText] = useState('');
  const [finished, setFinished] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  
  const scrollRef = useRef(null);
  const exportMenuRef = useRef(null);

  useEffect(() => {
    if (story.chapters.length < story.currentChapterNum && !finished) {
      generateOptions();
    }
  }, [story.currentChapterNum, finished]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [story.chapters, options]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const generateOptions = async () => {
    setLoading(true);
    try {
      const history = story.chapters.map((c, i) => `Chapter ${i + 1}: ${c}`).join('\n\n');
      const prompt = `Title: ${story.title}
Genre: ${story.genre}
Plot: ${story.plot}

${history ? `History:\n${history}\n\n` : ''}
Write two different versions for Chapter ${story.currentChapterNum}. 
Each version should be around 300-500 words.
Also, if the story should naturally end here, include "[END]" at the end of the version.

Format your response as follows:
---VERSION 1---
[Content]
---VERSION 2---
[Content]`;

      const response = await generateWithAI(prompt, settings);
      const v1Match = response.match(/---VERSION 1---([\s\S]*?)---VERSION 2---/);
      const v2Match = response.match(/---VERSION 2---([\s\S]*)$/);
      
      const v1 = v1Match ? v1Match[1].trim() : "Failed to generate version 1. Try again.";
      const v2 = v2Match ? v2Match[1].trim() : "Failed to generate version 2. Try again.";
      
      setOptions([v1, v2]);
    } catch (error) {
      console.error(error);
      alert("Failed to generate chapters. Check console.");
    } finally {
      setLoading(false);
    }
  };

  const selectOption = (index) => {
    let content = options[index];
    let isEnd = content.includes('[END]');
    content = content.replace('[END]', '').trim();

    const updatedStory = {
      ...story,
      chapters: [...story.chapters, content],
      currentChapterNum: isEnd ? story.currentChapterNum : story.currentChapterNum + 1
    };
    
    setStory(updatedStory);
    setOptions([]);
    if (isEnd) setFinished(true);
    
    window.electron.saveStory({
        filename: `${story.id}.json`,
        content: updatedStory
    });
  };

  const handleEdit = (index) => {
    setEditingIndex(index);
    setEditText(story.chapters[index]);
  };

  const saveEdit = () => {
    const newChapters = [...story.chapters];
    newChapters[editingIndex] = editText;
    const updatedStory = { ...story, chapters: newChapters };
    setStory(updatedStory);
    setEditingIndex(-1);
    
    window.electron.saveStory({
        filename: `${story.id}.json`,
        content: updatedStory
    });
  };

  const finishManually = () => {
    setFinished(true);
    setOptions([]);
  };

  const handleExport = async (format) => {
    setShowExportMenu(false);
    try {
        if (format === 'txt') await exportToTxt(story);
        if (format === 'pdf') await exportToPdf(story);
        if (format === 'docx') await exportToDocx(story);
    } catch (err) {
        console.error(err);
        alert("Export failed.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-screen flex flex-col bg-white shadow-2xl animate-fade-in">
      <div className="p-4 border-b flex justify-between items-center bg-gray-50">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="p-2 hover:bg-gray-200 rounded-full transition-colors" title="Back to Home"><Home size={20}/></button>
          <div>
            <h2 className="font-bold text-xl">{story.title}</h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest">{story.genre}</p>
          </div>
        </div>
        <div className="flex gap-2 relative" ref={exportMenuRef}>
            <button 
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
                <Download size={18}/> Export <ChevronDown size={14}/>
            </button>
            
            {showExportMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border rounded-xl shadow-xl z-50 overflow-hidden">
                    <button onClick={() => handleExport('txt')} className="w-full px-4 py-3 text-left hover:bg-gray-50 text-sm border-b">Plain Text (.txt)</button>
                    <button onClick={() => handleExport('pdf')} className="w-full px-4 py-3 text-left hover:bg-gray-50 text-sm border-b">PDF Document (.pdf)</button>
                    <button onClick={() => handleExport('docx')} className="w-full px-4 py-3 text-left hover:bg-gray-50 text-sm">Word Document (.docx)</button>
                </div>
            )}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-12">
        {story.chapters.map((chapter, i) => (
          <div key={i} className="group relative animate-fade-in">
            <div className="flex items-center gap-4 mb-4">
                <div className="h-px flex-1 bg-gray-200"></div>
                <span className="text-xs font-black text-gray-400 uppercase">Chapter {i + 1}</span>
                <div className="h-px flex-1 bg-gray-200"></div>
            </div>
            
            {editingIndex === i ? (
              <div className="space-y-4">
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full p-4 border rounded-lg h-64 focus:ring-2 focus:ring-blue-500 font-serif text-lg leading-relaxed"
                />
                <button onClick={saveEdit} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2">
                  <Save size={16}/> Save Edits
                </button>
              </div>
            ) : (
              <div className="relative">
                <p className="text-lg leading-relaxed text-gray-800 whitespace-pre-wrap font-serif">
                  {chapter}
                </p>
                <button 
                  onClick={() => handleEdit(i)}
                  className="absolute -right-6 top-0 p-2 text-gray-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Edit2 size={16}/>
                </button>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="animate-spin text-blue-600" size={40} />
            <p className="text-gray-500 animate-pulse">Drafting two variations of Chapter {story.currentChapterNum}...</p>
          </div>
        )}

        {!loading && options.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-t border-dashed border-gray-200">
            {options.map((opt, i) => (
              <div key={i} className="flex flex-col space-y-4 border rounded-xl p-6 hover:border-blue-500 transition-colors bg-gray-50 shadow-sm">
                <h3 className="font-bold text-blue-600 uppercase tracking-tighter text-xs">Option {i + 1}</h3>
                <div className="flex-1 overflow-y-auto max-h-96 text-lg text-gray-600 font-serif leading-relaxed italic">
                  {opt.replace('[END]', '')}
                  {opt.includes('[END]') && <span className="block mt-4 text-red-500 font-bold italic">[THIS ENDS THE STORY]</span>}
                </div>
                <button 
                  onClick={() => selectOption(i)}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 font-bold transition-transform hover:scale-[1.02]"
                >
                  <Check size={18}/> Choose Version {i + 1}
                </button>
              </div>
            ))}
          </div>
        )}

        {finished && (
          <div className="py-24 text-center space-y-6">
            <div className="inline-block p-6 bg-green-50 text-green-700 rounded-full mb-4">
                <Check size={64} />
            </div>
            <h2 className="text-5xl font-black tracking-tighter">The End.</h2>
            <p className="text-xl text-gray-400 font-light">Your story is complete. You can still edit the chapters above or export it.</p>
          </div>
        )}
      </div>

      {!finished && !loading && options.length === 0 && (
          <div className="p-6 border-t bg-white flex justify-center gap-6 shadow-inner">
              <button 
                onClick={generateOptions}
                className="bg-black text-white px-10 py-4 rounded-full flex items-center gap-3 hover:bg-gray-800 transition-all font-bold text-lg shadow-lg hover:scale-105 active:scale-95"
              >
                  <Send size={20}/> Write Next Chapter
              </button>
              <button 
                onClick={finishManually}
                className="border-2 border-red-100 text-red-500 px-8 py-4 rounded-full flex items-center gap-2 hover:bg-red-50 transition-all font-medium hover:border-red-200"
              >
                  <XCircle size={20}/> Finish Story Now
              </button>
          </div>
      )}
    </div>
  );
}
