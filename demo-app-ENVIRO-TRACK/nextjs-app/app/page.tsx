'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { Send, RotateCcw, Play, Pause, Brain, Users, Thermometer, AlertTriangle, Loader2, BookOpen, Calendar, Clock, Zap, FastForward, Rewind } from 'lucide-react'

// Dynamically import the 3D components to avoid SSR issues
const Globe = dynamic(() => import('../components/Globe'), { ssr: false })
const MetricsPanel = dynamic(() => import('../components/MetricsPanel'), { ssr: false })
const EducationalDashboard = dynamic(() => import('../components/EducationalDashboard'), { ssr: false })
const HistoricalTimeline = dynamic(() => import('../components/HistoricalTimeline'), { ssr: false })
const EducationalPopup = dynamic(() => import('../components/EducationalPopup'), { ssr: false })

interface EarthMetrics {
  co2Level: number
  toxicityLevel: number
  temperature: number
  humanPopulation: number
  animalPopulation: number
  plantPopulation: number
  oceanAcidity: number
  iceCapMelting: number
}

interface AICommand {
  command: string
  analysis: string
  timestamp: Date
  responseTime: number
  model: string
}

interface LessonHistory {
  id: string
  command: string
  analysis: string
  metrics: EarthMetrics
  pollutionLevel: number
  timestamp: Date
  lesson: {
    title: string
    description: string
    impact: string
    solutions: string[]
    difficulty: 'Easy' | 'Medium' | 'Hard'
    ageGroup: '5-8' | '9-12' | '13+'
    icon: string
    color: string
  }
}

interface SimulationState {
  isRunning: boolean
  speed: number // 1x, 10x, 100x, 1000x
  currentYear: number
  timeScale: number // Years per second
  totalTimePassed: number // Total years simulated
}

const exampleCommands = [
  "Add 1 million V8 trucks to the world",
  "Build 1000 coal power plants",
  "Cut down the Amazon rainforest",
  "Smash a meteor into Earth",
  "Start a nuclear war",
  "Crash the moon into Earth",
  "God saves the Earth",
  "Release 50 million tons of CO2",
  "Build 10,000 factories in China",
  "Erupt all volcanoes simultaneously",
  "Dump nuclear waste in the ocean",
  "Burn all fossil fuel reserves",
  "Destroy all coral reefs",
  "Release methane from permafrost",
  "Spray aerosols into the atmosphere",
  "Melt all polar ice caps",
  "Poison all freshwater sources"
]

const availableModels = [
  { id: 'deepseek-r1:8b', name: 'DeepSeek R1 (8B)', description: 'Slow & accurate (default)', disabled: false },
  { id: 'llama3.2:1b', name: 'Llama 3.2 (1B)', description: 'Fast, minimal reasoning', disabled: true },
  { id: 'qwen3:8b', name: 'Qwen3 (8B)', description: 'Fast inference', disabled: true },
  { id: 'deepseek-r1:1.5b', name: 'DeepSeek R1 (1.5B)', description: 'Fast inference', disabled: true }
]

// Earth's geological timeline with accurate CO2 data
const EARTH_CREATION_YEAR = -4500000000 // 4.5 billion years ago
const LIFE_START_YEAR = -3500000000 // 3.5 billion years ago
const DINOSAUR_ERA_START = -230000000 // 230 million years ago
const DINOSAUR_EXTINCTION = -66000000 // 66 million years ago
const HUMAN_ERA_START = -2000000 // 2 million years ago
const INDUSTRIAL_REVOLUTION = 1760 // 1760 AD
const MODERN_ERA = 1950 // 1950 AD
const CURRENT_YEAR = 2025 // Current year

// Real CO2 levels based on scientific data from CO2.Earth
const CO2_LEVELS = {
  [EARTH_CREATION_YEAR]: 100, // Pre-life Earth - very low CO2
  [LIFE_START_YEAR]: 150, // Early life - gradual increase
  [DINOSAUR_ERA_START]: 180, // Dinosaur era - higher CO2
  [DINOSAUR_EXTINCTION]: 200, // Post-extinction - volcanic CO2
  [HUMAN_ERA_START]: 250, // Early humans - stable levels
  [INDUSTRIAL_REVOLUTION]: 280, // Pre-industrial baseline (Keeling Curve start)
  [MODERN_ERA]: 310, // 1950 - beginning of rapid increase
  [CURRENT_YEAR]: 425 // August 2025 - current crisis level (updated from 427)
}

// CO2 progression rates based on real data
const CO2_RATES = {
  preLife: 0.00001, // Extremely slow before life
  earlyLife: 0.0001, // Very slow with early life
  dinosaurEra: 0.001, // Moderate during dinosaur era
  humanPreIndustrial: 0.01, // Gradual human impact
  industrialEra: 0.5, // Industrial revolution acceleration
  modernEra: 2.5, // Current crisis rate (2.5 ppm/year)
  futureProjection: 3.0 // Projected future rate
}

// Timeline speed adjustments for different eras
const TIMELINE_SPEEDS = {
  preHuman: 1000, // 1000 years per second before humans
  humanEra: 1, // 1 year per second from human era onwards
  industrialEra: 1, // 1 year per second during industrial era
  modernEra: 1 // 1 year per second in modern era
}

export default function Home() {
  const [metrics, setMetrics] = useState<EarthMetrics>({
    co2Level: CO2_LEVELS[EARTH_CREATION_YEAR], // Start at Earth creation CO2
    toxicityLevel: 0, // No pollution at creation
    temperature: 15, // Cooler baseline temperature
    humanPopulation: 0, // No humans yet
    animalPopulation: 0, // No animals yet
    plantPopulation: 0, // No plants yet
    oceanAcidity: 8.2, // Neutral pH
    iceCapMelting: 0, // No ice caps melted
  })

  const [simulation, setSimulation] = useState<SimulationState>({
    isRunning: false,
    speed: 1,
    currentYear: EARTH_CREATION_YEAR,
    timeScale: 1000, // 1000 years per second at 1x speed
    totalTimePassed: 0
  })

  const [pollutionLevel, setPollutionLevel] = useState(0)
  const [userInput, setUserInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [commandHistory, setCommandHistory] = useState<AICommand[]>([])
  const [currentAnalysis, setCurrentAnalysis] = useState<string>('')
  const [aiThinkingLog, setAiThinkingLog] = useState<string[]>([])
  const [specialEvent, setSpecialEvent] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState('deepseek-r1:8b')
  const [showEducationalDashboard, setShowEducationalDashboard] = useState(false)
  const [showHistoricalTimeline, setShowHistoricalTimeline] = useState(false)
  const [showEducationalPopup, setShowEducationalPopup] = useState(false)
  const [lastCommand, setLastCommand] = useState('')
  const [lessonHistory, setLessonHistory] = useState<LessonHistory[]>([])
  const [showLessonHistory, setShowLessonHistory] = useState(false)
  const [selectedLesson, setSelectedLesson] = useState<LessonHistory | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Helper function to generate lesson data
  const generateLessonData = (command: string, metrics: EarthMetrics, pollutionLevel: number) => {
    const lowerCommand = command.toLowerCase()
    
    // CO2 and Air Pollution related
    if (lowerCommand.includes('truck') || lowerCommand.includes('car') || lowerCommand.includes('vehicle') || lowerCommand.includes('co2') || lowerCommand.includes('emission')) {
      return {
        title: "🚗 Transportation Pollution",
        description: "Cars and trucks release harmful gases that warm our planet and make the air dirty.",
        impact: `This action adds ${Math.round(metrics.co2Level * 0.1)} ppm of CO2 to the atmosphere, making it harder for plants and animals to breathe.`,
        solutions: [
          "🚶‍♂️ Walk or bike to school instead of asking for a car ride",
          "🚌 Take the bus or carpool with friends",
          "💡 Turn off lights and electronics when not using them",
          "🌱 Plant a tree in your backyard or school garden",
          "♻️ Recycle paper, plastic, and metal to save energy"
        ],
        difficulty: 'Easy' as const,
        ageGroup: '5-8' as const,
        icon: '🚗',
        color: 'bg-blue-500'
      }
    }
    
    // Power plants and electricity
    if (lowerCommand.includes('power plant') || lowerCommand.includes('coal') || lowerCommand.includes('electricity') || lowerCommand.includes('factory')) {
      return {
        title: "⚡ Energy Production Impact",
        description: "Power plants burn fossil fuels to make electricity, but this creates pollution and warms our planet.",
        impact: `This increases air pollution by ${Math.round(metrics.toxicityLevel * 0.2)}% and raises Earth's temperature by ${(metrics.temperature - 15).toFixed(1)}°C.`,
        solutions: [
          "💡 Turn off lights when leaving a room",
          "🔌 Unplug chargers when not charging devices",
          "❄️ Close the refrigerator door quickly",
          "🌞 Open curtains to use natural sunlight",
          "🎮 Limit screen time to save electricity"
        ],
        difficulty: 'Easy' as const,
        ageGroup: '5-8' as const,
        icon: '⚡',
        color: 'bg-yellow-500'
      }
    }
    
    // Deforestation
    if (lowerCommand.includes('forest') || lowerCommand.includes('tree') || lowerCommand.includes('amazon') || lowerCommand.includes('cut down')) {
      return {
        title: "🌳 Deforestation Crisis",
        description: "Trees are Earth's lungs - they clean our air and provide homes for animals. Cutting them down hurts our planet.",
        impact: `This destroys ${Math.round(metrics.plantPopulation * 0.01)} plants and affects ${Math.round(metrics.animalPopulation * 0.005)} animals that depend on forests.`,
        solutions: [
          "🌱 Plant a tree or flower in your garden",
          "📚 Use both sides of paper before recycling",
          "📖 Read books from the library instead of buying new ones",
          "🍎 Choose foods that don't harm forests",
          "🎨 Draw pictures of trees and forests to raise awareness"
        ],
        difficulty: 'Medium' as const,
        ageGroup: '9-12' as const,
        icon: '🌳',
        color: 'bg-green-500'
      }
    }
    
    // Nuclear and radiation
    if (lowerCommand.includes('nuclear') || lowerCommand.includes('radiation') || lowerCommand.includes('waste')) {
      return {
        title: "☢️ Nuclear Waste Danger",
        description: "Nuclear waste is very dangerous and can harm people, animals, and plants for thousands of years.",
        impact: `This increases toxicity levels by ${Math.round(metrics.toxicityLevel * 0.3)}% and makes the environment unsafe for ${Math.round(metrics.animalPopulation * 0.01)} animals.`,
        solutions: [
          "💡 Learn about renewable energy like solar and wind",
          "🔋 Use rechargeable batteries instead of disposable ones",
          "♻️ Recycle electronics properly",
          "📚 Read about clean energy solutions",
          "🎨 Create art about a clean energy future"
        ],
        difficulty: 'Hard' as const,
        ageGroup: '13+' as const,
        icon: '☢️',
        color: 'bg-red-500'
      }
    }
    
    // Ocean pollution
    if (lowerCommand.includes('ocean') || lowerCommand.includes('sea') || lowerCommand.includes('water') || lowerCommand.includes('dump')) {
      return {
        title: "🌊 Ocean Pollution",
        description: "Our oceans are home to amazing creatures, but pollution is making them sick and dangerous.",
        impact: `This makes the ocean ${(8.2 - metrics.oceanAcidity).toFixed(1)} more acidic, harming sea life and coral reefs.`,
        solutions: [
          "🗑️ Pick up trash you see on the ground",
          "🚰 Turn off the tap while brushing teeth",
          "🧴 Use less plastic - bring a reusable water bottle",
          "🐠 Learn about ocean animals and their habitats",
          "🏖️ Clean up beaches with family and friends"
        ],
        difficulty: 'Easy' as const,
        ageGroup: '5-8' as const,
        icon: '🌊',
        color: 'bg-blue-400'
      }
    }
    
    // Climate change and temperature
    if (lowerCommand.includes('temperature') || lowerCommand.includes('climate') || lowerCommand.includes('warming') || lowerCommand.includes('ice')) {
      return {
        title: "🌡️ Climate Change",
        description: "Earth is getting warmer because of pollution, which is melting ice caps and changing weather patterns.",
        impact: `This raises Earth's temperature by ${(metrics.temperature - 15).toFixed(1)}°C and melts ${Math.round(metrics.iceCapMelting)}% of polar ice caps.`,
        solutions: [
          "🚶‍♂️ Walk or bike instead of using cars",
          "💡 Turn off lights and save energy",
          "🥗 Eat more vegetables and less meat",
          "♻️ Recycle everything you can",
          "🌱 Plant trees and flowers"
        ],
        difficulty: 'Medium' as const,
        ageGroup: '9-12' as const,
        icon: '🌡️',
        color: 'bg-orange-500'
      }
    }
    
    // Population and biodiversity
    if (lowerCommand.includes('population') || lowerCommand.includes('animal') || lowerCommand.includes('species') || lowerCommand.includes('extinction')) {
      return {
        title: "🐾 Biodiversity Loss",
        description: "Animals and plants are disappearing because of pollution and habitat destruction. We need them to keep Earth healthy!",
        impact: `This affects ${Math.round(metrics.animalPopulation * 0.02)} animals and ${Math.round(metrics.plantPopulation * 0.01)} plants, reducing Earth's biodiversity.`,
        solutions: [
          "🦋 Create a butterfly garden in your yard",
          "🐦 Put up bird feeders and bird baths",
          "🌱 Plant native flowers for local insects",
          "📚 Learn about endangered animals",
          "🎨 Draw pictures of animals to raise awareness"
        ],
        difficulty: 'Easy' as const,
        ageGroup: '5-8' as const,
        icon: '🐾',
        color: 'bg-purple-500'
      }
    }
    
    // Default lesson for other commands
    return {
      title: "🌍 Environmental Impact",
      description: "Every action we take affects our planet. Let's learn how to make positive changes!",
      impact: `This action changes our environment in ways that affect all living things on Earth.`,
      solutions: [
        "♻️ Recycle paper, plastic, and metal",
        "💡 Turn off lights when not needed",
        "🚰 Save water by taking shorter showers",
        "🚶‍♂️ Walk or bike for short trips",
        "🌱 Plant trees and flowers"
      ],
      difficulty: 'Easy' as const,
      ageGroup: '5-8' as const,
      icon: '🌍',
      color: 'bg-green-600'
    }
  }

  // AI thinking process simulation
  const thinkingSteps = [
    "Analyzing environmental impact...",
    "Calculating CO2 emissions...",
    "Estimating population effects...",
    "Computing temperature changes...",
    "Assessing ocean acidification...",
    "Evaluating biodiversity loss...",
    "Projecting climate consequences...",
    "Finalizing impact assessment..."
  ]

  const processUserCommand = async (command: string) => {
    setIsProcessing(true)
    setAiThinkingLog([])
    setCurrentAnalysis('')
    
    const startTime = Date.now()
    
    // Simulate AI thinking process
    for (let i = 0; i < thinkingSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200))
      setAiThinkingLog(prev => [...prev, thinkingSteps[i]])
    }

    try {
      const response = await fetch('/api/process-command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          command,
          currentMetrics: metrics,
          pollutionLevel,
          model: selectedModel,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to process command')
      }

      const data = await response.json()
      const endTime = Date.now()
      const responseTime = (endTime - startTime) / 1000

      // Update metrics
      setMetrics(data.metrics)
      setPollutionLevel(data.pollutionLevel)
      setCurrentAnalysis(data.analysis)
      setSpecialEvent(data.specialEvent)

      // Add to command history
      const newCommand: AICommand = {
        command,
        analysis: data.analysis,
        timestamp: new Date(),
        responseTime,
        model: selectedModel
      }
      setCommandHistory(prev => [newCommand, ...prev.slice(0, 9)])

      // Show educational popup after successful command processing
      setLastCommand(command)
      setShowEducationalPopup(true)

      // Store lesson in history
      const lessonData = {
        id: Date.now().toString(),
        command,
        analysis: data.analysis,
        metrics: data.metrics,
        pollutionLevel: data.pollutionLevel,
        timestamp: new Date(),
        lesson: generateLessonData(command, data.metrics, data.pollutionLevel)
      }
      setLessonHistory(prev => [lessonData, ...prev])

    } catch (error) {
      console.error('Error processing command:', error)
      setCurrentAnalysis('Error: Failed to process command. Please try again.')
    } finally {
      setIsProcessing(false)
      setAiThinkingLog([])
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isProcessing && userInput.trim()) {
      processUserCommand(userInput.trim())
    }
  }

  const handleExampleClick = (example: string) => {
    if (isProcessing) return
    setUserInput(example)
    // Auto-submit after a short delay
    setTimeout(() => {
      processUserCommand(example)
    }, 100)
  }

  const resetEarth = () => {
    setMetrics({
      co2Level: CO2_LEVELS[EARTH_CREATION_YEAR], // Reset to creation CO2
      toxicityLevel: 0,
      temperature: 15,
      humanPopulation: 0,
      animalPopulation: 0,
      plantPopulation: 0,
      oceanAcidity: 8.2,
      iceCapMelting: 0,
    })
    setPollutionLevel(0)
    setSimulation(prev => ({
      ...prev,
      isRunning: false,
      currentYear: EARTH_CREATION_YEAR,
      totalTimePassed: 0,
      timeScale: TIMELINE_SPEEDS.preHuman * prev.speed // Reset to pre-human timeScale
    }))
    setCommandHistory([])
    setCurrentAnalysis('')
    setSpecialEvent(null)
    setAiThinkingLog([])
    setIsProcessing(false)
  }

  const toggleSimulation = () => {
    setSimulation(prev => ({
      ...prev,
      isRunning: !prev.isRunning
    }))
  }

  const changeSimulationSpeed = (newSpeed: number) => {
    setSimulation(prev => {
      // Determine the appropriate timeScale based on current era and speed multiplier
      let baseTimeScale = TIMELINE_SPEEDS.preHuman; // Default for pre-human eras
      
      if (prev.currentYear >= HUMAN_ERA_START) {
        baseTimeScale = TIMELINE_SPEEDS.humanEra; // 1 year per second from human era
      }
      
      return {
        ...prev,
        speed: newSpeed,
        timeScale: baseTimeScale * newSpeed
      }
    })
  }

  const jumpToEra = (targetYear: number) => {
    setSimulation(prev => {
      // Determine the appropriate timeScale for the target era
      let baseTimeScale = TIMELINE_SPEEDS.preHuman;
      if (targetYear >= HUMAN_ERA_START) {
        baseTimeScale = TIMELINE_SPEEDS.humanEra; // 1 year per second from human era
      }
      
      return {
        ...prev,
        currentYear: targetYear,
        totalTimePassed: Math.abs(targetYear - EARTH_CREATION_YEAR),
        timeScale: baseTimeScale * prev.speed
      }
    })
    
    // Update metrics based on the era with accurate CO2 levels
    if (targetYear >= CURRENT_YEAR) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[CURRENT_YEAR], // 425 ppm - current crisis level
        toxicityLevel: 25, // High modern pollution
        temperature: 32, // Current warming
        humanPopulation: 9000000000,
        animalPopulation: 100000000000,
        plantPopulation: 1000000000000,
        oceanAcidity: 8.0, // Acidified oceans
        iceCapMelting: 25, // Significant ice loss
      }))
      setPollutionLevel(35)
    } else if (targetYear >= MODERN_ERA) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[MODERN_ERA], // 310 ppm - 1950 levels
        toxicityLevel: 15,
        temperature: 30,
        humanPopulation: 9000000000,
        animalPopulation: 100000000000,
        plantPopulation: 1000000000000,
        oceanAcidity: 8.1,
        iceCapMelting: 10,
      }))
      setPollutionLevel(25)
    } else if (targetYear >= INDUSTRIAL_REVOLUTION) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[INDUSTRIAL_REVOLUTION], // 280 ppm - pre-industrial
        toxicityLevel: 5,
        temperature: 20,
        humanPopulation: 1000000000,
        animalPopulation: 50000000000,
        plantPopulation: 800000000000,
        oceanAcidity: 8.2,
        iceCapMelting: 0,
      }))
      setPollutionLevel(5)
    } else if (targetYear >= HUMAN_ERA_START) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[HUMAN_ERA_START], // 250 ppm - early humans
        toxicityLevel: 0,
        temperature: 18,
        humanPopulation: 1000000,
        animalPopulation: 20000000000,
        plantPopulation: 600000000000,
        oceanAcidity: 8.3,
        iceCapMelting: 0,
      }))
      setPollutionLevel(0)
    } else if (targetYear >= DINOSAUR_EXTINCTION) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[DINOSAUR_EXTINCTION], // 200 ppm - post-extinction
        toxicityLevel: 0,
        temperature: 22,
        humanPopulation: 0,
        animalPopulation: 50000000000,
        plantPopulation: 400000000000,
        oceanAcidity: 8.4,
        iceCapMelting: 0,
      }))
      setPollutionLevel(0)
    } else if (targetYear >= DINOSAUR_ERA_START) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[DINOSAUR_ERA_START], // 180 ppm - dinosaur era
        toxicityLevel: 0,
        temperature: 25,
        humanPopulation: 0,
        animalPopulation: 80000000000,
        plantPopulation: 300000000000,
        oceanAcidity: 8.5,
        iceCapMelting: 0,
      }))
      setPollutionLevel(0)
    } else if (targetYear >= LIFE_START_YEAR) {
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[LIFE_START_YEAR], // 150 ppm - early life
        toxicityLevel: 0,
        temperature: 20,
        humanPopulation: 0,
        animalPopulation: 1000000000,
        plantPopulation: 100000000000,
        oceanAcidity: 8.6,
        iceCapMelting: 0,
      }))
      setPollutionLevel(0)
    } else {
      // Earth creation - no life
      setMetrics(prev => ({
        ...prev,
        co2Level: CO2_LEVELS[EARTH_CREATION_YEAR], // 100 ppm - creation
        toxicityLevel: 0,
        temperature: 15,
        humanPopulation: 0,
        animalPopulation: 0,
        plantPopulation: 0,
        oceanAcidity: 8.8,
        iceCapMelting: 0,
      }))
      setPollutionLevel(0)
    }
  }

  const formatYear = (year: number) => {
    if (year < 0) {
      const absYear = Math.abs(year)
      if (absYear >= 1000000000) {
        return `${(absYear / 1000000000).toFixed(2)} billion years ago`
      } else if (absYear >= 1000000) {
        return `${(absYear / 1000000).toFixed(2)} million years ago`
      } else if (absYear >= 1000) {
        return `${(absYear / 1000).toFixed(2)} thousand years ago`
      } else {
        return `${absYear.toFixed(2)} years ago`
      }
    } else {
      return `${year.toFixed(2)} AD`
    }
  }

  const getEraColor = (year: number) => {
    if (year >= MODERN_ERA) return 'text-red-400'
    if (year >= INDUSTRIAL_REVOLUTION) return 'text-orange-400'
    if (year >= HUMAN_ERA_START) return 'text-yellow-400'
    if (year >= DINOSAUR_EXTINCTION) return 'text-green-400'
    if (year >= DINOSAUR_ERA_START) return 'text-blue-400'
    if (year >= LIFE_START_YEAR) return 'text-purple-400'
    return 'text-gray-400'
  }

  // Calculate realistic CO2 progression based on geological era
  const calculateCO2Progression = (currentYear: number, baseCO2: number) => {
    let progressionRate = 0;
    
    if (currentYear < LIFE_START_YEAR) {
      progressionRate = CO2_RATES.preLife;
    } else if (currentYear < DINOSAUR_ERA_START) {
      progressionRate = CO2_RATES.earlyLife;
    } else if (currentYear < HUMAN_ERA_START) {
      progressionRate = CO2_RATES.dinosaurEra;
    } else if (currentYear < INDUSTRIAL_REVOLUTION) {
      progressionRate = CO2_RATES.humanPreIndustrial;
    } else if (currentYear < MODERN_ERA) {
      progressionRate = CO2_RATES.industrialEra;
    } else if (currentYear < CURRENT_YEAR) {
      progressionRate = CO2_RATES.modernEra;
    } else {
      progressionRate = CO2_RATES.futureProjection;
    }
    
    return Math.min(baseCO2 + progressionRate, 1000); // Cap at 1000 ppm
  }

  // Auto-simulation loop for continuous evolution with accurate CO2
  useEffect(() => {
    if (!simulation.isRunning || isProcessing) return

    const interval = setInterval(() => {
      setSimulation(prev => {
        // Dynamically adjust timeScale based on current era
        let currentTimeScale = prev.timeScale;
        const currentYear = prev.currentYear;
        
        // Determine the appropriate base timeScale for the current era
        let baseTimeScale = TIMELINE_SPEEDS.preHuman;
        if (currentYear >= HUMAN_ERA_START) {
          baseTimeScale = TIMELINE_SPEEDS.humanEra; // 1 year per second from human era
        }
        
        // Update timeScale if it doesn't match the current era
        const expectedTimeScale = baseTimeScale * prev.speed;
        if (currentTimeScale !== expectedTimeScale) {
          currentTimeScale = expectedTimeScale;
        }
        
        const newTotalTime = prev.totalTimePassed + currentTimeScale / 10
        const newYear = EARTH_CREATION_YEAR + newTotalTime
        
        return {
          ...prev,
          currentYear: newYear,
          totalTimePassed: newTotalTime,
          timeScale: currentTimeScale
        }
      })

      // Gradually evolve Earth based on time with realistic CO2 progression
      setMetrics(prev => {
        const currentYear = simulation.currentYear;
        const speedMultiplier = simulation.speed; // Get current speed multiplier
        
        // Determine timeline speed based on era
        let eraSpeed = TIMELINE_SPEEDS.preHuman;
        if (currentYear >= HUMAN_ERA_START) {
          eraSpeed = TIMELINE_SPEEDS.humanEra; // 1 year per second from human era
        }
        
        // Scale all metric changes by the speed multiplier
        const scaleFactor = speedMultiplier / 10; // Adjust for 100ms interval
        
        // Natural evolution with accurate CO2 rates
        if (currentYear < LIFE_START_YEAR) {
          // Pre-life Earth - very stable, minimal CO2 change
          return {
            ...prev,
            co2Level: calculateCO2Progression(currentYear, prev.co2Level),
            temperature: Math.min(prev.temperature + 0.00001 * scaleFactor, 20)
          }
        } else if (currentYear < DINOSAUR_ERA_START) {
          // Early life - gradual CO2 increase from photosynthesis
          return {
            ...prev,
            co2Level: calculateCO2Progression(currentYear, prev.co2Level),
            temperature: Math.min(prev.temperature + 0.0001 * scaleFactor, 25),
            oceanAcidity: Math.max(prev.oceanAcidity - 0.00001 * scaleFactor, 8.0)
          }
        } else if (currentYear < HUMAN_ERA_START) {
          // Dinosaur era - more dynamic CO2 changes
          return {
            ...prev,
            co2Level: calculateCO2Progression(currentYear, prev.co2Level),
            temperature: Math.min(prev.temperature + 0.001 * scaleFactor, 30),
            oceanAcidity: Math.max(prev.oceanAcidity - 0.0001 * scaleFactor, 7.8)
          }
        } else if (currentYear < INDUSTRIAL_REVOLUTION) {
          // Human pre-industrial - gradual human impact (scaled by speed)
          return {
            ...prev,
            co2Level: calculateCO2Progression(currentYear, prev.co2Level),
            toxicityLevel: Math.min(prev.toxicityLevel + 0.001 * scaleFactor, 5),
            temperature: Math.min(prev.temperature + 0.01 * scaleFactor, 20)
          }
        } else if (currentYear < MODERN_ERA) {
          // Industrial era - accelerated CO2 increase (scaled by speed)
          return {
            ...prev,
            co2Level: calculateCO2Progression(currentYear, prev.co2Level),
            toxicityLevel: Math.min(prev.toxicityLevel + 0.01 * scaleFactor, 50),
            temperature: Math.min(prev.temperature + 0.05 * scaleFactor, 35),
            oceanAcidity: Math.max(prev.oceanAcidity - 0.001 * scaleFactor, 7.5),
            iceCapMelting: Math.min(prev.iceCapMelting + 0.01 * scaleFactor, 30)
          }
        } else {
          // Modern era - crisis-level CO2 increase (scaled by speed)
          return {
            ...prev,
            co2Level: calculateCO2Progression(currentYear, prev.co2Level),
            toxicityLevel: Math.min(prev.toxicityLevel + 0.02 * scaleFactor, 75),
            temperature: Math.min(prev.temperature + 0.08 * scaleFactor, 40),
            oceanAcidity: Math.max(prev.oceanAcidity - 0.002 * scaleFactor, 7.0),
            iceCapMelting: Math.min(prev.iceCapMelting + 0.02 * scaleFactor, 50)
          }
        }
      })
    }, 100) // Update every 100ms for smooth animation

    return () => clearInterval(interval)
  }, [simulation.isRunning, simulation.timeScale, simulation.totalTimePassed, isProcessing])

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  return (
    <div className="globe-container">
      {/* 3D Globe */}
      <Globe 
        pollutionLevel={pollutionLevel} 
        metrics={metrics} 
        specialEvent={specialEvent}
      />
      
      {/* Pollution Overlay */}
      <div className="pollution-overlay">
        {pollutionLevel > 0 && (
          <div 
            className="absolute inset-0 bg-red-500 opacity-20"
            style={{ opacity: Math.min(pollutionLevel / 100 * 0.4, 0.4) }}
          />
        )}
      </div>

      {/* Timeline Display */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 text-white text-center">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold">Earth Timeline</h3>
          </div>
          <div className={`text-2xl font-bold ${getEraColor(simulation.currentYear)}`}>
            {formatYear(simulation.currentYear)}
          </div>
          <div className="text-sm text-gray-400 mt-1">
            {simulation.isRunning ? `Simulating at ${simulation.speed}x speed` : 'Simulation paused'}
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-20">
        <div className="metrics-panel rounded-lg p-4 mb-4 max-w-sm max-h-[80vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-2">AI Earth Controller</h2>
          
          {/* Simulation Controls */}
          <div className="space-y-3 mb-4">
            <div className="flex gap-2">
              <button
                onClick={toggleSimulation}
                disabled={isProcessing}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded flex-1"
              >
                {simulation.isRunning ? <Pause size={16} /> : <Play size={16} />}
                {simulation.isRunning ? 'Pause' : 'Start'} Simulation
              </button>
              <button
                onClick={resetEarth}
                className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 rounded"
              >
                <RotateCcw size={16} />
                Reset
              </button>
            </div>

            {/* Speed Controls */}
            <div className="space-y-2">
              <label className="text-sm text-gray-300">Simulation Speed:</label>
              <div className="flex gap-1">
                {[1, 10, 100, 1000].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => changeSimulationSpeed(speed)}
                    className={`px-2 py-1 text-xs rounded ${
                      simulation.speed === speed
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>

            {/* Era Jump Buttons */}
            <div className="space-y-2">
              <label className="text-sm text-gray-300">Jump to Era:</label>
              <div className="grid grid-cols-2 gap-1">
                <button
                  onClick={() => jumpToEra(EARTH_CREATION_YEAR)}
                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 hover:bg-gray-600 rounded"
                >
                  🌍 Creation
                </button>
                <button
                  onClick={() => jumpToEra(LIFE_START_YEAR)}
                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 hover:bg-gray-600 rounded"
                >
                  🧬 Life Begins
                </button>
                <button
                  onClick={() => jumpToEra(DINOSAUR_ERA_START)}
                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 hover:bg-gray-600 rounded"
                >
                  🦕 Dinosaur Era
                </button>
                <button
                  onClick={() => jumpToEra(HUMAN_ERA_START)}
                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 hover:bg-gray-600 rounded"
                >
                  👤 Humans
                </button>
                <button
                  onClick={() => jumpToEra(INDUSTRIAL_REVOLUTION)}
                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 hover:bg-gray-600 rounded"
                >
                  🏭 Industrial
                </button>
                <button
                  onClick={() => jumpToEra(MODERN_ERA)}
                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 hover:bg-gray-600 rounded"
                >
                  🚗 Modern
                </button>
              </div>
            </div>
          </div>

          {/* Educational Controls */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setShowEducationalDashboard(true)}
              className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded"
            >
              <BookOpen size={16} />
              Learning Dashboard
            </button>
            <button
              onClick={() => setShowHistoricalTimeline(true)}
              className="flex items-center gap-2 px-3 py-2 bg-orange-600 hover:bg-orange-700 rounded"
            >
              <Calendar size={16} />
              Historical Timeline
            </button>
            <button
              onClick={() => setShowLessonHistory(true)}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 rounded"
            >
              <BookOpen size={16} />
              Lesson History ({lessonHistory.length})
            </button>
          </div>

          {/* Command Input */}
          <form onSubmit={handleSubmit} className="mb-4">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Type your environmental command..."
                disabled={isProcessing}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white placeholder-gray-400 disabled:bg-gray-700"
              />
              <button
                type="submit"
                disabled={isProcessing || !userInput.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded flex items-center gap-2"
              >
                {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Send
              </button>
            </div>
          </form>

          {/* Example Commands */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-300">Example Commands:</h3>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {exampleCommands.slice(0, 5).map((example, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(example)}
                  disabled={isProcessing}
                  className="block w-full text-left px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 rounded text-gray-300 disabled:text-gray-500"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* AI Thinking Log */}
          {aiThinkingLog.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold mb-2 text-gray-300 flex items-center gap-2">
                <Brain size={14} />
                AI Analysis:
              </h3>
              <div className="space-y-1">
                {aiThinkingLog.map((step, index) => (
                  <div key={index} className="text-xs text-gray-400 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Current Analysis */}
          {currentAnalysis && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold mb-2 text-gray-300">Impact Analysis:</h3>
              <div className="max-h-32 overflow-y-auto bg-gray-800 p-3 rounded">
                <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                  {currentAnalysis}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Panel */}
      <div className="absolute top-4 right-4 z-20">
        <MetricsPanel metrics={metrics} pollutionLevel={pollutionLevel} />
      </div>

      {/* Command History */}
      <div className="absolute bottom-4 right-4 z-20">
        <div className="metrics-panel rounded-lg p-4 max-w-md">
          <h3 className="text-sm font-semibold mb-2 text-gray-300">Recent AI Requests:</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {commandHistory.map((cmd, index) => (
              <div key={index} className="text-xs border-l-2 border-blue-500 pl-2">
                <div className="text-gray-400 mb-1">
                  <span className="font-semibold">{cmd.model}</span> • {cmd.responseTime.toFixed(1)}s
                </div>
                <div className="text-gray-300 mb-1">{cmd.command}</div>
                <div className="text-gray-500 text-xs">{cmd.timestamp.toLocaleTimeString()}</div>
              </div>
            ))}
            {commandHistory.length === 0 && (
              <div className="text-gray-500 text-xs">No commands yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Model Selection */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="metrics-panel rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-2 text-gray-300">AI Model:</h3>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm disabled:bg-gray-700"
          >
            {availableModels.map((model) => (
              <option key={model.id} value={model.id} disabled={model.disabled}>
                {model.name} - {model.description}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Educational Dashboard Modal */}
      <EducationalDashboard
        isOpen={showEducationalDashboard}
        onClose={() => setShowEducationalDashboard(false)}
        onRunCommand={processUserCommand}
        onUpdateInput={(command) => setUserInput(command)}
        currentMetrics={metrics}
      />

             {/* Historical Timeline Modal */}
       <HistoricalTimeline
         isOpen={showHistoricalTimeline}
         onClose={() => setShowHistoricalTimeline(false)}
         onRunCommand={processUserCommand}
         onUpdateInput={(command) => setUserInput(command)}
         currentMetrics={metrics}
       />

       {/* Educational Popup Modal */}
       <EducationalPopup
         isOpen={showEducationalPopup}
         onClose={() => setShowEducationalPopup(false)}
         command={lastCommand}
         analysis={currentAnalysis}
         metrics={metrics}
         pollutionLevel={pollutionLevel}
       />

       {/* Lesson History Modal */}
       {showLessonHistory && (
         <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
           <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
             {/* Header */}
             <div className="flex items-center justify-between p-6 border-b border-gray-700">
               <div className="flex items-center gap-3">
                 <BookOpen className="w-6 h-6 text-green-400" />
                 <h2 className="text-xl font-bold text-white">Lesson History</h2>
                 <span className="text-sm text-gray-400">({lessonHistory.length} lessons)</span>
               </div>
               <button
                 onClick={() => setShowLessonHistory(false)}
                 className="text-gray-400 hover:text-white transition-colors"
               >
                 ✕
               </button>
             </div>
             
             {/* Content */}
             <div className="p-6 overflow-y-auto max-h-[70vh]">
               {lessonHistory.length === 0 ? (
                 <div className="text-center py-12">
                   <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                   <h3 className="text-xl font-bold text-gray-400 mb-2">No Lessons Yet</h3>
                   <p className="text-gray-500">Complete some commands to see your lesson history here!</p>
                 </div>
               ) : (
                 <div className="space-y-4">
                   {lessonHistory.map((lesson) => (
                     <div
                       key={lesson.id}
                       className="bg-gray-800 border border-gray-600 rounded-lg p-4 hover:border-green-500 transition-colors cursor-pointer"
                       onClick={() => setSelectedLesson(lesson)}
                     >
                       <div className="flex items-start justify-between">
                         <div className="flex-1">
                           <div className="flex items-center gap-3 mb-2">
                             <div className="text-2xl">{lesson.lesson.icon}</div>
                             <h3 className="text-lg font-bold text-white">{lesson.lesson.title}</h3>
                             <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                               lesson.lesson.difficulty === 'Easy' ? 'bg-green-600 text-white' :
                               lesson.lesson.difficulty === 'Medium' ? 'bg-yellow-600 text-white' :
                               'bg-red-600 text-white'
                             }`}>
                               {lesson.lesson.difficulty}
                             </span>
                           </div>
                           <p className="text-gray-300 text-sm mb-2">{lesson.lesson.description}</p>
                           <div className="flex items-center gap-4 text-xs text-gray-400">
                             <span>Command: "{lesson.command}"</span>
                             <span>• {lesson.timestamp.toLocaleTimeString()}</span>
                             <span>• Age: {lesson.lesson.ageGroup}</span>
                           </div>
                         </div>
                         <button className="text-blue-400 hover:text-blue-300 text-sm">
                           View Details →
                         </button>
                       </div>
                     </div>
                   ))}
                 </div>
               )}
             </div>
           </div>
         </div>
       )}

       {/* Selected Lesson Detail Modal */}
       {selectedLesson && (
         <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
           <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
             {/* Header */}
             <div className="flex items-center justify-between p-6 border-b border-gray-700">
               <div className="flex items-center gap-3">
                 <div className="text-2xl">{selectedLesson.lesson.icon}</div>
                 <h2 className="text-xl font-bold text-white">{selectedLesson.lesson.title}</h2>
               </div>
               <button
                 onClick={() => setSelectedLesson(null)}
                 className="text-gray-400 hover:text-white transition-colors"
               >
                 ✕
               </button>
             </div>
             
             {/* Content */}
             <div className="p-6 overflow-y-auto max-h-[60vh]">
               <div className="space-y-6">
                 {/* Lesson Info */}
                 <div className="bg-gray-800 rounded-lg p-4">
                   <h3 className="font-semibold text-white mb-2">Lesson Information</h3>
                   <p className="text-gray-300 text-sm mb-3">{selectedLesson.lesson.description}</p>
                   <div className="flex gap-4 text-xs">
                     <span className="text-gray-400">Difficulty: <span className="text-white">{selectedLesson.lesson.difficulty}</span></span>
                     <span className="text-gray-400">Age Group: <span className="text-white">{selectedLesson.lesson.ageGroup}</span></span>
                     <span className="text-gray-400">Time: <span className="text-white">{selectedLesson.timestamp.toLocaleString()}</span></span>
                   </div>
                 </div>

                 {/* Command Used */}
                 <div className="bg-gray-800 rounded-lg p-4">
                   <h3 className="font-semibold text-white mb-2">Command Used</h3>
                   <div className="bg-gray-700 p-3 rounded border border-gray-600">
                     <code className="text-green-400">{selectedLesson.command}</code>
                   </div>
                 </div>

                 {/* Environmental Impact */}
                 <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4">
                   <h3 className="font-semibold text-red-300 mb-2">🚨 Environmental Impact</h3>
                   <p className="text-red-200 text-sm">{selectedLesson.lesson.impact}</p>
                 </div>

                 {/* Solutions */}
                 <div className="bg-gray-800 rounded-lg p-4">
                   <h3 className="font-semibold text-white mb-3">💡 How Can You Help?</h3>
                   <div className="space-y-2">
                     {selectedLesson.lesson.solutions.map((solution, index) => (
                       <div key={index} className="flex items-start gap-3 bg-green-900/20 border border-green-500/30 rounded-lg p-3">
                         <div className="text-lg">{solution.split(' ')[0]}</div>
                         <p className="text-green-200 text-sm flex-1">{solution.split(' ').slice(1).join(' ')}</p>
                       </div>
                     ))}
                   </div>
                 </div>

                 {/* Metrics at Time */}
                 <div className="bg-gray-800 rounded-lg p-4">
                   <h3 className="font-semibold text-white mb-3">📊 Earth's State at This Time</h3>
                   <div className="grid grid-cols-2 gap-3 text-sm">
                     <div className="flex justify-between">
                       <span className="text-gray-400">CO₂ Level:</span>
                       <span className="text-white">{selectedLesson.metrics.co2Level} ppm</span>
                     </div>
                     <div className="flex justify-between">
                       <span className="text-gray-400">Air Toxicity:</span>
                       <span className="text-white">{selectedLesson.metrics.toxicityLevel}%</span>
                     </div>
                     <div className="flex justify-between">
                       <span className="text-gray-400">Temperature:</span>
                       <span className="text-white">{selectedLesson.metrics.temperature}°C</span>
                     </div>
                     <div className="flex justify-between">
                       <span className="text-gray-400">Pollution Level:</span>
                       <span className="text-white">{selectedLesson.pollutionLevel}%</span>
                     </div>
                   </div>
                 </div>
               </div>
             </div>
             
             {/* Footer */}
             <div className="flex items-center justify-between p-6 border-t border-gray-700">
               <button
                 onClick={() => setSelectedLesson(null)}
                 className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
               >
                 Back to History
               </button>
               <button
                 onClick={() => {
                   setSelectedLesson(null)
                   setShowLessonHistory(false)
                 }}
                 className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
               >
                 Close
               </button>
             </div>
           </div>
         </div>
       )}
     </div>
   )
 } 