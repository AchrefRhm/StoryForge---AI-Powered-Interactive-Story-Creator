import React, { useState } from 'react';
import { Character, Setting, PlotPoint, Story } from '../types/story';
import { StoryGenerator } from '../utils/storyGenerator';
import { StorageManager } from '../utils/storage';
import { Plus, X, User, MapPin, BookOpen } from 'lucide-react';

interface StoryCreatorProps {
  onStoryCreated: (story: Story) => void;
  onCancel: () => void;
}

export default function StoryCreator({ onStoryCreated, onCancel }: StoryCreatorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [setting, setSetting] = useState<Setting>({
    id: '',
    name: '',
    description: '',
    timesPeriod: '',
    mood: 'adventurous',
    environment: ''
  });
  const [plotPoints, setPlotPoints] = useState<PlotPoint[]>([]);
  const [currentStep, setCurrentStep] = useState(1);

  const addCharacter = () => {
    const newCharacter: Character = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      description: '',
      personality: '',
      role: 'supporting',
      traits: []
    };
    setCharacters([...characters, newCharacter]);
  };

  const updateCharacter = (id: string, updates: Partial<Character>) => {
    setCharacters(characters.map(char => 
      char.id === id ? { ...char, ...updates } : char
    ));
  };

  const removeCharacter = (id: string) => {
    setCharacters(characters.filter(char => char.id !== id));
  };

  const addPlotPoint = () => {
    const newPlotPoint: PlotPoint = {
      id: Math.random().toString(36).substr(2, 9),
      title: '',
      description: '',
      type: 'conflict',
      tension: 5
    };
    setPlotPoints([...plotPoints, newPlotPoint]);
  };

  const updatePlotPoint = (id: string, updates: Partial<PlotPoint>) => {
    setPlotPoints(plotPoints.map(plot => 
      plot.id === id ? { ...plot, ...updates } : plot
    ));
  };

  const removePlotPoint = (id: string) => {
    setPlotPoints(plotPoints.filter(plot => plot.id !== id));
  };

  const generateStory = () => {
    if (!title || !description || characters.length === 0 || !setting.name) {
      alert('Please fill in all required fields');
      return;
    }

    const story = StoryGenerator.generateStory(title, description, characters, setting, plotPoints);
    StorageManager.saveStory(story);
    onStoryCreated(story);
  };

  const steps = [
    { number: 1, title: 'Story Basics', icon: BookOpen },
    { number: 2, title: 'Characters', icon: User },
    { number: 3, title: 'Setting', icon: MapPin },
    { number: 4, title: 'Plot Points', icon: BookOpen }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Story</h1>
        <div className="flex items-center space-x-4 mb-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`flex items-center px-4 py-2 rounded-lg cursor-pointer transition-all ${
                currentStep === step.number
                  ? 'bg-purple-600 text-white'
                  : currentStep > step.number
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
              onClick={() => setCurrentStep(step.number)}
            >
              <step.icon className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Story Basics</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Story Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter your story title..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Describe your story's premise..."
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Characters</h2>
              <button
                onClick={addCharacter}
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Character
              </button>
            </div>
            <div className="space-y-4">
              {characters.map((character) => (
                <div key={character.id} className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-medium text-gray-900">Character</h3>
                    <button
                      onClick={() => removeCharacter(character.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Character name"
                      value={character.name}
                      onChange={(e) => updateCharacter(character.id, { name: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <select
                      value={character.role}
                      onChange={(e) => updateCharacter(character.id, { role: e.target.value as Character['role'] })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="protagonist">Protagonist</option>
                      <option value="antagonist">Antagonist</option>
                      <option value="supporting">Supporting</option>
                    </select>
                    <textarea
                      placeholder="Character description"
                      value={character.description}
                      onChange={(e) => updateCharacter(character.id, { description: e.target.value })}
                      rows={2}
                      className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="Personality traits (e.g., brave, intelligent, kind)"
                      value={character.traits.join(', ')}
                      onChange={(e) => updateCharacter(character.id, { traits: e.target.value.split(',').map(t => t.trim()).filter(t => t) })}
                      className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>
              ))}
              {characters.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No characters added yet. Click "Add Character" to get started.
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Setting</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Setting Name *</label>
                <input
                  type="text"
                  placeholder="e.g., The Enchanted Forest"
                  value={setting.name}
                  onChange={(e) => setSetting({ ...setting, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
                <input
                  type="text"
                  placeholder="e.g., Medieval times, 1920s, Future"
                  value={setting.timesPeriod}
                  onChange={(e) => setSetting({ ...setting, timesPeriod: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mood</label>
                <select
                  value={setting.mood}
                  onChange={(e) => setSetting({ ...setting, mood: e.target.value as Setting['mood'] })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="mysterious">Mysterious</option>
                  <option value="adventurous">Adventurous</option>
                  <option value="romantic">Romantic</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Environment</label>
                <input
                  type="text"
                  placeholder="e.g., Dense forest, Urban city, Space station"
                  value={setting.environment}
                  onChange={(e) => setSetting({ ...setting, environment: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  placeholder="Describe the setting in detail..."
                  value={setting.description}
                  onChange={(e) => setSetting({ ...setting, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Plot Points</h2>
              <button
                onClick={addPlotPoint}
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Plot Point
              </button>
            </div>
            <div className="space-y-4">
              {plotPoints.map((plotPoint) => (
                <div key={plotPoint.id} className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-medium text-gray-900">Plot Point</h3>
                    <button
                      onClick={() => removePlotPoint(plotPoint.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Plot point title"
                      value={plotPoint.title}
                      onChange={(e) => updatePlotPoint(plotPoint.id, { title: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <select
                      value={plotPoint.type}
                      onChange={(e) => updatePlotPoint(plotPoint.id, { type: e.target.value as PlotPoint['type'] })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="beginning">Beginning</option>
                      <option value="conflict">Conflict</option>
                      <option value="climax">Climax</option>
                      <option value="resolution">Resolution</option>
                    </select>
                    <textarea
                      placeholder="Plot point description"
                      value={plotPoint.description}
                      onChange={(e) => updatePlotPoint(plotPoint.id, { description: e.target.value })}
                      rows={2}
                      className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tension Level: {plotPoint.tension}/10
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={plotPoint.tension}
                        onChange={(e) => updatePlotPoint(plotPoint.id, { tension: parseInt(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {plotPoints.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No plot points added yet. Click "Add Plot Point" to structure your story.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <div>
          {currentStep > 1 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Previous
            </button>
          )}
        </div>
        <div className="space-x-4">
          <button
            onClick={onCancel}
            className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
          {currentStep < 4 ? (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              onClick={generateStory}
              className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
            >
              Generate Story
            </button>
          )}
        </div>
      </div>
    </div>
  );
}