import React, { useState, useEffect } from 'react';
import { Story, StoryNode } from '../types/story';
import { StorageManager } from '../utils/storage';
import { ExportManager } from '../utils/export';
import { ArrowLeft, RotateCcw, Download, Share, Map, BookOpen } from 'lucide-react';

interface StoryReaderProps {
  story: Story;
  onBack: () => void;
}

export default function StoryReader({ story, onBack }: StoryReaderProps) {
  const [currentNodeId, setCurrentNodeId] = useState(story.rootNodeId);
  const [storyPath, setStoryPath] = useState<StoryNode[]>([]);
  const [showStoryMap, setShowStoryMap] = useState(false);

  useEffect(() => {
    const savedProgress = StorageManager.getCurrentStoryNode();
    if (savedProgress && savedProgress.storyId === story.id) {
      setCurrentNodeId(savedProgress.nodeId);
    }
    loadCurrentNode();
  }, [currentNodeId, story.id]);

  const loadCurrentNode = () => {
    const currentNode = story.nodes.find(node => node.id === currentNodeId);
    if (currentNode && !storyPath.find(node => node.id === currentNode.id)) {
      setStoryPath([...storyPath, currentNode]);
    }
    StorageManager.setCurrentStoryNode(story.id, currentNodeId);
  };

  const currentNode = story.nodes.find(node => node.id === currentNodeId);

  const handleChoice = (nextNodeId: string) => {
    setCurrentNodeId(nextNodeId);
  };

  const restartStory = () => {
    setCurrentNodeId(story.rootNodeId);
    setStoryPath([]);
    StorageManager.clearCurrentStory();
  };

  const goToPreviousNode = () => {
    if (storyPath.length > 1) {
      const previousPath = storyPath.slice(0, -1);
      const previousNode = previousPath[previousPath.length - 1];
      setStoryPath(previousPath);
      setCurrentNodeId(previousNode.id);
    }
  };

  if (!currentNode) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <h2 className="text-xl font-semibold text-red-600 mb-4">Story Error</h2>
        <p className="text-gray-600 mb-6">Unable to load the current story node.</p>
        <button
          onClick={restartStory}
          className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Restart Story
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{story.title}</h1>
            <p className="text-gray-600 text-sm lg:text-base">{story.description}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowStoryMap(!showStoryMap)}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Story Map"
          >
            <Map className="w-4 h-4" />
          </button>
          <button
            onClick={() => ExportManager.downloadAsText(story)}
            className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
            title="Export as Text"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={() => ExportManager.copyToClipboard(story)}
            className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
            title="Copy to Clipboard"
          >
            <Share className="w-4 h-4" />
          </button>
          <button
            onClick={restartStory}
            className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
            title="Restart Story"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-6 bg-gray-100 rounded-lg p-4">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{storyPath.length} / {story.nodes.length} scenes</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-purple-600 to-teal-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(storyPath.length / story.nodes.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Story Map */}
      {showStoryMap && (
        <div className="mb-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <BookOpen className="w-4 h-4 mr-2" />
            Story Path
          </h3>
          <div className="space-y-2">
            {storyPath.map((node, index) => (
              <div key={node.id} className="flex items-center space-x-2 text-sm">
                <div className={`w-2 h-2 rounded-full ${
                  node.id === currentNodeId ? 'bg-purple-600' : 'bg-gray-400'
                }`} />
                <span className={node.id === currentNodeId ? 'font-medium text-purple-600' : 'text-gray-600'}>
                  Scene {index + 1}: {node.content.substring(0, 60)}...
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Story Content */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-8">
          <div className="prose prose-lg max-w-none mb-8">
            <p className="text-gray-800 leading-relaxed text-lg">
              {currentNode.content}
            </p>
          </div>

          {currentNode.isEnding ? (
            <div className="text-center py-8 border-t border-gray-200">
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium mb-4 ${
                currentNode.endingType === 'happy' ? 'bg-green-100 text-green-800' :
                currentNode.endingType === 'tragic' ? 'bg-red-100 text-red-800' :
                currentNode.endingType === 'mysterious' ? 'bg-purple-100 text-purple-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {currentNode.endingType?.toUpperCase()} ENDING
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">The End</h3>
              <p className="text-gray-600 mb-6">
                Thank you for reading "{story.title}". Your choices led to this unique ending!
              </p>
              <div className="space-x-4">
                <button
                  onClick={restartStory}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Read Again
                </button>
                <button
                  onClick={onBack}
                  className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Back to Library
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">What do you do?</h3>
              {currentNode.choices.map((choice, index) => (
                <button
                  key={choice.id}
                  onClick={() => handleChoice(choice.nextNodeId)}
                  className="w-full text-left p-4 bg-gray-50 hover:bg-purple-50 border border-gray-200 hover:border-purple-300 rounded-lg transition-all group"
                >
                  <span className="flex items-center justify-between">
                    <span className="text-gray-800 group-hover:text-purple-800 font-medium">
                      {index + 1}. {choice.text}
                    </span>
                    <ArrowLeft className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transform rotate-180 transition-colors" />
                  </span>
                </button>
              ))}
              
              {storyPath.length > 1 && (
                <div className="pt-4 border-t border-gray-100">
                  <button
                    onClick={goToPreviousNode}
                    className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Go back to previous scene
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}