"use client";

import { useState, useEffect } from "react";
import { 
  BookOpen, 
  GraduationCap, 
  Target, 
  CheckCircle, 
  Play, 
  Pause, 
  ArrowRight, 
  Lightbulb,
  Info,
  Award,
  Users,
  Globe
} from "lucide-react";

interface LearningPath {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutes
  topics: string[];
  completed: boolean;
  unlocked: boolean;
}

interface Tutorial {
  id: string;
  title: string;
  content: string;
  interactive: boolean;
  command?: string;
  expectedOutcome?: string;
}

interface StudentProgress {
  totalLessons: number;
  completedLessons: number;
  currentStreak: number;
  totalPoints: number;
  achievements: string[];
  lastLessonDate: Date;
}

const learningPaths: LearningPath[] = [
  {
    id: "climate-basics",
    title: "🌍 Climate Change Basics",
    description: "Learn the fundamentals of climate change and global warming",
    difficulty: "beginner",
    duration: 15,
    topics: ["Greenhouse Effect", "CO2 Emissions", "Temperature Rise", "Ice Melting"],
    completed: false,
    unlocked: true
  },
  {
    id: "pollution-101",
    title: "☁️ Air Pollution & Toxicity",
    description: "Understand how pollution affects our air and health",
    difficulty: "beginner",
    duration: 12,
    topics: ["Air Quality", "Toxicity Levels", "Health Effects", "Clean Air Solutions"],
    completed: false,
    unlocked: true
  },
  {
    id: "ecosystem-impacts",
    title: "🦁 Ecosystem & Biodiversity",
    description: "Explore how environmental changes affect plants and animals",
    difficulty: "intermediate",
    duration: 18,
    topics: ["Habitat Loss", "Species Extinction", "Food Chains", "Conservation"],
    completed: false,
    unlocked: false
  },
  {
    id: "ocean-crisis",
    title: "🌊 Ocean Acidification",
    description: "Discover how CO2 affects our oceans and marine life",
    difficulty: "intermediate",
    duration: 20,
    topics: ["Ocean pH", "Marine Life", "Coral Reefs", "Ocean Health"],
    completed: false,
    unlocked: false
  },
  {
    id: "human-impact",
    title: "👥 Human Population & Health",
    description: "Learn how environmental changes affect human societies",
    difficulty: "advanced",
    duration: 25,
    topics: ["Population Dynamics", "Health Effects", "Social Impact", "Future Scenarios"],
    completed: false,
    unlocked: false
  }
];

const tutorials: Tutorial[] = [
  {
    id: "intro-climate",
    title: "What is Climate Change?",
    content: "Climate change is when Earth's weather patterns change over a long time. It's like Earth is getting a fever! When we burn fossil fuels like coal and oil, we release CO2 (carbon dioxide) into the air. This CO2 acts like a blanket around Earth, trapping heat and making it warmer.",
    interactive: false
  },
  {
    id: "greenhouse-effect",
    title: "The Greenhouse Effect",
    content: "Imagine Earth is like a greenhouse for plants. Sunlight comes in and warms everything up, but some of that heat gets trapped inside. This is natural and keeps Earth warm enough for life. But when we add too much CO2, it's like putting extra blankets on Earth - it gets too hot!",
    interactive: false
  },
  {
    id: "test-pollution",
    title: "Test Pollution Effects",
    content: "Let's see what happens when we add pollution to our world! Try this command to see how factories affect our environment.",
    interactive: true,
    command: "Build 100 factories in a city",
    expectedOutcome: "You'll see CO2 levels rise, air toxicity increase, and populations affected"
  },
  {
    id: "restore-earth",
    title: "Restore Earth",
    content: "Now let's see how we can help Earth recover! Use this special command to restore our planet to a healthy state.",
    interactive: true,
    command: "God saves the Earth",
    expectedOutcome: "All environmental metrics will return to healthy levels"
  }
];

export default function EducationalDashboard({ 
  isOpen, 
  onClose, 
  onRunCommand,
  onUpdateInput,
  currentMetrics 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onRunCommand: (command: string) => void;
  onUpdateInput: (command: string) => void;
  currentMetrics: any;
}) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tutorials' | 'progress'>('dashboard');
  const [currentTutorial, setCurrentTutorial] = useState<Tutorial | null>(null);
  const [progress, setProgress] = useState<StudentProgress>({
    totalLessons: learningPaths.length,
    completedLessons: 0,
    currentStreak: 0,
    totalPoints: 0,
    achievements: [],
    lastLessonDate: new Date()
  });

  const [unlockedPaths, setUnlockedPaths] = useState<string[]>(['climate-basics', 'pollution-101']);

  // Calculate progress based on current metrics
  useEffect(() => {
    let completedCount = 0;
    const newAchievements: string[] = [];

    // Check if student has explored different environmental concepts
    if (currentMetrics.co2Level > 500) {
      newAchievements.push("CO2 Explorer");
    }
    if (currentMetrics.toxicityLevel > 20) {
      newAchievements.push("Pollution Investigator");
    }
    if (currentMetrics.temperature > 35) {
      newAchievements.push("Climate Scientist");
    }
    if (currentMetrics.humanPopulation < 8000000000) {
      newAchievements.push("Population Analyst");
    }

    // Unlock new paths based on progress
    if (completedCount >= 2 && !unlockedPaths.includes('ecosystem-impacts')) {
      setUnlockedPaths(prev => [...prev, 'ecosystem-impacts']);
    }
    if (completedCount >= 4 && !unlockedPaths.includes('ocean-crisis')) {
      setUnlockedPaths(prev => [...prev, 'ocean-crisis']);
    }
    if (completedCount >= 6 && !unlockedPaths.includes('human-impact')) {
      setUnlockedPaths(prev => [...prev, 'human-impact']);
    }

    setProgress(prev => ({
      ...prev,
      completedLessons: completedCount,
      achievements: [...prev.achievements, ...Array.from(newAchievements)]
    }));
  }, [currentMetrics, unlockedPaths]);

  const startTutorial = (tutorial: Tutorial) => {
    setCurrentTutorial(tutorial);
    setActiveTab('tutorials');
  };

  const runTutorialCommand = (command: string) => {
    if (onRunCommand) {
      onRunCommand(command);
    }
    if (onUpdateInput) {
      onUpdateInput(command);
    }
    setCurrentTutorial(null);
  };

  const completePath = (pathId: string) => {
    setProgress(prev => ({
      ...prev,
      completedLessons: prev.completedLessons + 1,
      totalPoints: prev.totalPoints + 100,
      currentStreak: prev.currentStreak + 1,
      lastLessonDate: new Date()
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold text-white">Educational Dashboard</h1>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 inline mr-2" />
            Learning Paths
          </button>
          <button
            onClick={() => setActiveTab('tutorials')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'tutorials'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Lightbulb className="w-4 h-4 inline mr-2" />
            Interactive Tutorials
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'progress'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Target className="w-4 h-4 inline mr-2" />
            My Progress
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Welcome to Earth School! 🌍</h2>
                <p className="text-gray-300 text-lg">
                  Learn about climate change through interactive experiments and real-time simulations
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {learningPaths.map((path) => (
                  <div
                    key={path.id}
                    className={`bg-gray-800 rounded-lg p-6 border-2 transition-all duration-300 ${
                      path.unlocked
                        ? 'border-gray-600 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/25'
                        : 'border-gray-700 opacity-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2">{path.title}</h3>
                        <p className="text-gray-300 text-sm mb-3">{path.description}</p>
                        
                        <div className="flex items-center gap-4 mb-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            path.difficulty === 'beginner' ? 'bg-green-600 text-white' :
                            path.difficulty === 'intermediate' ? 'bg-yellow-600 text-white' :
                            'bg-red-600 text-white'
                          }`}>
                            {path.difficulty}
                          </span>
                          <span className="text-gray-400 text-sm">
                            ⏱️ {path.duration} min
                          </span>
                        </div>

                        <div className="mb-4">
                          <h4 className="text-sm font-semibold text-gray-300 mb-2">Topics:</h4>
                          <div className="flex flex-wrap gap-2">
                            {path.topics.map((topic, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      {path.unlocked ? (
                        <button
                          onClick={() => completePath(path.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        >
                          {path.completed ? (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              Completed
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4" />
                              Start Learning
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-500">
                          <Award className="w-4 h-4" />
                          Complete previous lessons to unlock
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tutorials' && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Interactive Tutorials</h2>
                <p className="text-gray-300 text-lg">
                  Learn by doing! These tutorials will guide you through environmental concepts
                </p>
              </div>

              {currentTutorial ? (
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">{currentTutorial.title}</h3>
                    <button
                      onClick={() => setCurrentTutorial(null)}
                      className="text-gray-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="text-gray-300 mb-6 leading-relaxed">
                    {currentTutorial.content}
                  </div>

                  {currentTutorial.interactive && (
                    <div className="bg-gray-700 rounded-lg p-4">
                      <h4 className="font-semibold text-white mb-2">Try This Command:</h4>
                      <div className="bg-gray-800 p-3 rounded border border-gray-600 mb-3">
                        <code className="text-green-400">{currentTutorial.command}</code>
                      </div>
                      <p className="text-sm text-gray-300 mb-4">
                        <strong>Expected Outcome:</strong> {currentTutorial.expectedOutcome}
                      </p>
                      <button
                        onClick={() => runTutorialCommand(currentTutorial.command!)}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        Run Command
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {tutorials.map((tutorial) => (
                    <div
                      key={tutorial.id}
                      className="bg-gray-800 rounded-lg p-6 border border-gray-600 hover:border-blue-500 transition-colors cursor-pointer"
                      onClick={() => startTutorial(tutorial)}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <Lightbulb className="w-6 h-6 text-yellow-400" />
                        <h3 className="text-lg font-semibold text-white">{tutorial.title}</h3>
                      </div>
                      <p className="text-gray-300 text-sm mb-3">
                        {tutorial.content.substring(0, 100)}...
                      </p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          tutorial.interactive ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'
                        }`}>
                          {tutorial.interactive ? 'Interactive' : 'Information'}
                        </span>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">My Learning Progress</h2>
                <p className="text-gray-300 text-lg">
                  Track your achievements and learning journey
                </p>
              </div>

              {/* Progress Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-gray-800 rounded-lg p-6 text-center">
                  <div className="text-3xl font-bold text-blue-400 mb-2">
                    {progress.completedLessons}/{progress.totalLessons}
                  </div>
                  <div className="text-gray-300">Lessons Completed</div>
                </div>
                
                <div className="bg-gray-800 rounded-lg p-6 text-center">
                  <div className="text-3xl font-bold text-green-400 mb-2">
                    {progress.currentStreak}
                  </div>
                  <div className="text-gray-300">Day Streak</div>
                </div>
                
                <div className="bg-gray-800 rounded-lg p-6 text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-2">
                    {progress.totalPoints}
                  </div>
                  <div className="text-gray-300">Total Points</div>
                </div>
                
                <div className="bg-gray-800 rounded-lg p-6 text-center">
                  <div className="text-3xl font-bold text-purple-400 mb-2">
                    {progress.achievements.length}
                  </div>
                  <div className="text-gray-300">Achievements</div>
                </div>
              </div>

              {/* Achievements */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-400" />
                  Achievements Unlocked
                </h3>
                {progress.achievements.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {progress.achievements.map((achievement, index) => (
                      <div key={index} className="bg-gray-700 rounded-lg p-4 text-center">
                        <div className="text-2xl mb-2">🏆</div>
                        <div className="text-white font-semibold">{achievement}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-400 py-8">
                    <Award className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Complete lessons to unlock achievements!</p>
                  </div>
                )}
              </div>

              {/* Learning Stats */}
              <div className="bg-gray-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  Learning Statistics
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Last Lesson Date:</span>
                    <span className="text-white">
                      {progress.lastLessonDate.toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Completion Rate:</span>
                    <span className="text-white">
                      {Math.round((progress.completedLessons / progress.totalLessons) * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Average Points per Lesson:</span>
                    <span className="text-white">
                      {progress.completedLessons > 0 ? Math.round(progress.totalPoints / progress.completedLessons) : 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
