import { Character, Setting, PlotPoint, StoryNode, StoryChoice, Story } from '../types/story';

export class StoryGenerator {
  private static generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private static getRandomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private static generateStoryContent(
    characters: Character[],
    setting: Setting,
    plotPoint: PlotPoint,
    nodeType: 'beginning' | 'middle' | 'ending' = 'middle'
  ): string {
    const protagonist = characters.find(c => c.role === 'protagonist') || characters[0];
    const antagonist = characters.find(c => c.role === 'antagonist');
    
    const templates = {
      beginning: [
        `In the ${setting.environment} of ${setting.name}, ${protagonist.name} ${protagonist.description.toLowerCase()}. The ${setting.timesPeriod} air was thick with ${setting.mood === 'mysterious' ? 'secrets' : setting.mood === 'dark' ? 'foreboding' : 'anticipation'}.`,
        `${protagonist.name} had always known that ${setting.name} held mysteries. As a ${protagonist.personality} person, they felt ${setting.mood === 'light' ? 'excited' : 'apprehensive'} about what lay ahead.`,
        `The story begins in ${setting.name}, where ${protagonist.name} discovers something that would change everything. The ${setting.environment} seemed to whisper of ${plotPoint.title.toLowerCase()}.`
      ],
      middle: [
        `As ${protagonist.name} ${protagonist.traits.includes('brave') ? 'courageously' : 'cautiously'} approached the heart of the matter, ${plotPoint.description}. The tension was ${plotPoint.tension > 7 ? 'almost unbearable' : plotPoint.tension > 4 ? 'mounting steadily' : 'slowly building'}.`,
        `${protagonist.name}'s ${protagonist.personality} nature led them to ${plotPoint.description.toLowerCase()}. ${antagonist ? `${antagonist.name}, with their ${antagonist.personality} demeanor, stood as the primary obstacle.` : 'The challenges ahead seemed insurmountable.'}`,
        `In this ${setting.mood} moment within ${setting.name}, ${protagonist.name} realized that ${plotPoint.title.toLowerCase()} was more complex than initially thought. ${plotPoint.description}`
      ],
      ending: [
        `Finally, ${protagonist.name} ${plotPoint.type === 'resolution' ? 'found peace' : 'faced the ultimate challenge'} in ${setting.name}. The ${setting.mood} atmosphere of the ${setting.environment} seemed to ${plotPoint.tension > 5 ? 'hold its breath' : 'exhale in relief'}.`,
        `As the story reaches its conclusion, ${protagonist.name} ${protagonist.traits.includes('wise') ? 'wisely' : 'finally'} understood the true meaning of ${plotPoint.title}. The ${setting.timesPeriod} setting of ${setting.name} would never be the same.`,
        `The ${setting.mood} conclusion unfolds as ${protagonist.name} ${plotPoint.description.toLowerCase()}. In ${setting.name}, the echoes of this adventure would resonate forever.`
      ]
    };

    return this.getRandomElement(templates[nodeType]);
  }

  private static generateChoices(
    characters: Character[],
    setting: Setting,
    currentTension: number
  ): StoryChoice[] {
    const protagonist = characters.find(c => c.role === 'protagonist') || characters[0];
    const choices: StoryChoice[] = [];

    const choiceTemplates = [
      {
        text: `Use ${protagonist.traits.includes('intelligent') ? 'wit' : 'instinct'} to solve the problem`,
        consequence: 'Your clever approach reveals new possibilities.',
        tensionChange: -1
      },
      {
        text: `Confront the challenge ${protagonist.traits.includes('brave') ? 'head-on' : 'despite your fears'}`,
        consequence: 'Bold action leads to unexpected results.',
        tensionChange: 2
      },
      {
        text: `Seek help from ${characters.length > 1 ? 'a companion' : 'an unlikely ally'}`,
        consequence: 'Cooperation opens new paths forward.',
        tensionChange: 0
      },
      {
        text: `Explore the ${setting.environment} for clues`,
        consequence: 'The environment reveals hidden secrets.',
        tensionChange: 1
      }
    ];

    const selectedTemplates = choiceTemplates
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.random() < 0.7 ? 3 : 2);

    selectedTemplates.forEach(template => {
      choices.push({
        id: this.generateId(),
        text: template.text,
        consequence: template.consequence,
        nextNodeId: this.generateId()
      });
    });

    return choices;
  }

  static generateStory(
    title: string,
    description: string,
    characters: Character[],
    setting: Setting,
    plotPoints: PlotPoint[]
  ): Story {
    const storyId = this.generateId();
    const nodes: StoryNode[] = [];
    const rootNodeId = this.generateId();

    // Generate root node
    const rootContent = this.generateStoryContent(
      characters,
      setting,
      plotPoints[0] || { title: 'The Beginning', description: 'A new adventure starts', type: 'beginning', tension: 3, id: '1' },
      'beginning'
    );

    const rootChoices = this.generateChoices(characters, setting, 3);
    
    const rootNode: StoryNode = {
      id: rootNodeId,
      content: rootContent,
      choices: rootChoices,
      isEnding: false
    };

    nodes.push(rootNode);

    // Generate branching paths
    const generateBranch = (parentChoices: StoryChoice[], depth: number = 0, tension: number = 5) => {
      if (depth > 4) return; // Limit depth to prevent infinite recursion

      parentChoices.forEach(choice => {
        const newTension = Math.max(1, Math.min(10, tension + (Math.random() > 0.5 ? 1 : -1)));
        const isEnding = depth > 2 && Math.random() < 0.4; // 40% chance of ending after depth 2
        
        const nodeContent = isEnding 
          ? this.generateStoryContent(characters, setting, plotPoints[Math.min(plotPoints.length - 1, depth)], 'ending')
          : this.generateStoryContent(characters, setting, plotPoints[Math.min(plotPoints.length - 1, depth)], 'middle');

        const node: StoryNode = {
          id: choice.nextNodeId,
          content: `${choice.consequence} ${nodeContent}`,
          choices: isEnding ? [] : this.generateChoices(characters, setting, newTension),
          isEnding,
          endingType: isEnding ? this.getRandomElement(['happy', 'tragic', 'mysterious', 'neutral'] as const) : undefined
        };

        nodes.push(node);

        if (!isEnding) {
          generateBranch(node.choices, depth + 1, newTension);
        }
      });
    };

    generateBranch(rootChoices);

    return {
      id: storyId,
      title,
      description,
      characters,
      setting,
      plotPoints,
      nodes,
      rootNodeId,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: [setting.mood, ...characters.map(c => c.role)]
    };
  }
}