import React, { useState } from 'react';
import { Story } from './types/story';
import StoryLibrary from './components/StoryLibrary';
import StoryCreator from './components/StoryCreator';
import StoryReader from './components/StoryReader';
import { Sparkles, Book, Feather } from 'lucide-react';

type AppView = 'library' | 'create' | 'read';

function App() {
  const [currentView, setCurrentView] = useState<AppView>('library');
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  const handleStoryCreated = (story: Story) => {
    setSelectedStory(story);
    setCurrentView('read');
  };

  const handleStorySelect = (story: Story) => {
    setSelectedStory(story);
    setCurrentView('read');
  };

  const handleBackToLibrary = () => {
    setSelectedStory(null);
    setCurrentView('library');
  };

  const handleCreateNew = () => {
    setCurrentView('create');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-teal-50">
      {/* Header */}
      {currentView === 'library' && (
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-purple-600 to-teal-600 rounded-lg">
                  <Feather className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-teal-600 bg-clip-text text-transparent">
                    StoryForge
                  </h1>
                  <p className="text-sm text-gray-600">AI-Powered Interactive Story Creator</p>
                </div>
              </div>
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Rule-Based AI</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Book className="w-4 h-4" />
                  <span>Interactive Stories</span>
                </div>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="py-8">
        {currentView === 'library' && (
          <StoryLibrary
            onStorySelect={handleStorySelect}
            onCreateNew={handleCreateNew}
          />
        )}
        
        {currentView === 'create' && (
          <StoryCreator
            onStoryCreated={handleStoryCreated}
            onCancel={handleBackToLibrary}
          />
        )}
        
        {currentView === 'read' && selectedStory && (
          <StoryReader
            story={selectedStory}
            onBack={handleBackToLibrary}
          />
        )}
      </main>

      {/* Footer */}
      {currentView === 'library' && (
        <footer className="bg-white border-t border-gray-200 mt-16">
          <div className="max-w-6xl mx-auto px-6 py-8">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <Feather className="w-5 h-5 text-purple-600" />
                <span className="font-semibold text-gray-900">StoryForge</span>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Create immersive, branching narratives with our AI-powered story generation engine.
                All processing happens locally in your browser for complete privacy.
              </p>
              <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
                <span>✨ Local AI Processing</span>
                <span>📚 Unlimited Stories</span>
                <span>🔒 Complete Privacy</span>
                <span>📱 Responsive Design</span>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;