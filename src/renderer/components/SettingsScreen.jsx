import React, { useState, useEffect } from 'react';
import { Settings, Save, ArrowLeft } from 'lucide-react';

export default function SettingsScreen({ onBack }) {
  const [settings, setSettings] = useState({ geminiKey: '', groqKey: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    window.electron.getSettings().then(savedSettings => {
      if (savedSettings && Object.keys(savedSettings).length > 0) {
        setSettings(savedSettings);
      }
    });
  }, []);

  const handleSave = async () => {
    await window.electron.saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Settings className="text-gray-600" /> Settings
          </h1>
        </div>
      </div>

      <div className="space-y-6 bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Google Gemini API Key</label>
          <input
            type="password"
            value={settings.geminiKey}
            onChange={(e) => setSettings({ ...settings, geminiKey: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            placeholder="Enter Gemini API Key"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Groq API Key</label>
          <input
            type="password"
            value={settings.groqKey}
            onChange={(e) => setSettings({ ...settings, groqKey: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            placeholder="Enter Groq API Key"
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
        >
          <Save size={20} />
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>
      
      <p className="mt-4 text-sm text-gray-500 text-center">
        Your API keys are stored locally on your machine.
      </p>
    </div>
  );
}
