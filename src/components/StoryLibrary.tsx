import React, { useState, useEffect } from 'react';
import { Story } from '../types/story';
import { StorageManager } from '../utils/storage';
import { ExportManager } from '../utils/export';
import { BookOpen, Calendar, Tag, Search, Download, Share, Trash2, Play } from 'lucide-react';

interface StoryLibraryProps {
  onStorySelect: (story: Story) => void;
  onCreateNew: () => void;
}

export default function StoryLibrary({ onStorySelect, onCreateNew }: StoryLibraryProps) {
  const [stories, setStories] = useState<Story[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'date' | 'updated'>('updated');
  const [filterTag, setFilterTag] = useState('');

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = () => {
    const loadedStories = StorageManager.getAllStories();
    setStories(loadedStories);
  };

  const filteredStories = stories
    .filter(story => 
      story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      story.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(story => !filterTag || story.tags.includes(filterTag))
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'updated':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        default:
          return 0;
      }
    });

  const allTags = Array.from(new Set(stories.flatMap(story => story.tags)));

  const handleDeleteStory = (storyId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (window.confirm('Are you sure you want to delete this story?')) {
      StorageManager.deleteStory(storyId);
      loadStories();
    }
  };

  const handleExportStory = (story: Story, format: 'text' | 'pdf', event: React.MouseEvent) => {
    event.stopPropagation();
    if (format === 'text') {
      ExportManager.downloadAsText(story);
    } else {
      ExportManager.downloadAsPDF(story);
    }
  };

  const handleShareStory = (story: Story, event: React.MouseEvent) => {
    event.stopPropagation();
    ExportManager.copyToClipboard(story);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Story Library</h1>
          <p className="text-gray-600">
            {stories.length} {stories.length === 1 ? 'story' : 'stories'} in your collection
          </p>
        </div>
        <button
          onClick={onCreateNew}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
        >
          Create New Story
        </button>
      </div>

      <div className="mb-6 space-y-4 lg:space-y-0 lg:flex lg:items-center lg:space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search stories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex space-x-4">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'title' | 'date' | 'updated')}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="updated">Recently Updated</option>
            <option value="date">Date Created</option>
            <option value="title">Title</option>
          </select>
          
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredStories.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">
            {searchTerm || filterTag ? 'No stories match your search' : 'No stories yet'}
          </h2>
          <p className="text-gray-500 mb-6">
            {searchTerm || filterTag
              ? 'Try adjusting your search terms or filters'
              : 'Create your first interactive story to get started'
            }
          </p>
          {!searchTerm && !filterTag && (
            <button
              onClick={onCreateNew}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create Your First Story
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story) => (
            <div
              key={story.id}
              className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer group border border-gray-200"
              onClick={() => onStorySelect(story)}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-2">
                    {story.title}
                  </h3>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => handleExportStory(story, 'text', e)}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Export as Text"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleShareStory(story, e)}
                      className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                      title="Copy to Clipboard"
                    >
                      <Share className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteStory(story.id, e)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete Story"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {story.description}
                </p>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {story.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                  {story.tags.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                      +{story.tags.length - 3} more
                    </span>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(story.updatedAt).toLocaleDateString()}
                  </div>
                  <div className="flex items-center text-purple-600 font-medium">
                    <Play className="w-3 h-3 mr-1" />
                    Read Story
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{story.characters.length} characters</span>
                    <span>{story.nodes.length} scenes</span>
                    <span className={`capitalize px-2 py-1 rounded ${
                      story.setting.mood === 'light' ? 'bg-yellow-100 text-yellow-800' :
                      story.setting.mood === 'dark' ? 'bg-gray-100 text-gray-800' :
                      story.setting.mood === 'mysterious' ? 'bg-purple-100 text-purple-800' :
                      story.setting.mood === 'adventurous' ? 'bg-green-100 text-green-800' :
                      'bg-pink-100 text-pink-800'
                    }`}>
                      {story.setting.mood}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}