import { Story } from '../types/story';

const STORIES_KEY = 'storyforge-stories';
const CURRENT_STORY_KEY = 'storyforge-current-story';

export class StorageManager {
  static saveStory(story: Story): void {
    const stories = this.getAllStories();
    const existingIndex = stories.findIndex(s => s.id === story.id);
    
    if (existingIndex >= 0) {
      stories[existingIndex] = { ...story, updatedAt: new Date() };
    } else {
      stories.push(story);
    }
    
    localStorage.setItem(STORIES_KEY, JSON.stringify(stories));
  }

  static getAllStories(): Story[] {
    const storiesJson = localStorage.getItem(STORIES_KEY);
    if (!storiesJson) return [];
    
    try {
      return JSON.parse(storiesJson).map((story: any) => ({
        ...story,
        createdAt: new Date(story.createdAt),
        updatedAt: new Date(story.updatedAt)
      }));
    } catch {
      return [];
    }
  }

  static getStoryById(id: string): Story | null {
    const stories = this.getAllStories();
    return stories.find(s => s.id === id) || null;
  }

  static deleteStory(id: string): void {
    const stories = this.getAllStories();
    const filteredStories = stories.filter(s => s.id !== id);
    localStorage.setItem(STORIES_KEY, JSON.stringify(filteredStories));
  }

  static setCurrentStoryNode(storyId: string, nodeId: string): void {
    localStorage.setItem(CURRENT_STORY_KEY, JSON.stringify({ storyId, nodeId }));
  }

  static getCurrentStoryNode(): { storyId: string; nodeId: string } | null {
    const currentJson = localStorage.getItem(CURRENT_STORY_KEY);
    if (!currentJson) return null;
    
    try {
      return JSON.parse(currentJson);
    } catch {
      return null;
    }
  }

  static clearCurrentStory(): void {
    localStorage.removeItem(CURRENT_STORY_KEY);
  }

  static exportStoryAsText(story: Story): string {
    let text = `# ${story.title}\n\n${story.description}\n\n`;
    
    text += `## Characters\n`;
    story.characters.forEach(char => {
      text += `- **${char.name}** (${char.role}): ${char.description}\n`;
    });
    
    text += `\n## Setting\n${story.setting.name} - ${story.setting.description}\n`;
    text += `Time Period: ${story.setting.timesPeriod}\nMood: ${story.setting.mood}\n\n`;
    
    text += `## Story Paths\n`;
    const visitedNodes = new Set<string>();
    
    const addNodeToText = (nodeId: string, depth: number = 0) => {
      if (visitedNodes.has(nodeId)) return;
      visitedNodes.add(nodeId);
      
      const node = story.nodes.find(n => n.id === nodeId);
      if (!node) return;
      
      const indent = '  '.repeat(depth);
      text += `${indent}- ${node.content}\n`;
      
      if (node.isEnding) {
        text += `${indent}  *[${node.endingType?.toUpperCase()} ENDING]*\n`;
      } else {
        node.choices.forEach((choice, index) => {
          text += `${indent}  ${index + 1}. ${choice.text}\n`;
          addNodeToText(choice.nextNodeId, depth + 1);
        });
      }
    };
    
    addNodeToText(story.rootNodeId);
    
    return text;
  }
}