'use client'

import { useState, useEffect } from 'react'
import { X, Lightbulb, Heart, Leaf, Users, Thermometer, AlertTriangle, BookOpen, Star } from 'lucide-react'

interface EducationalPopupProps {
  isOpen: boolean
  onClose: () => void
  command: string
  analysis: string
  metrics: {
    co2Level: number
    toxicityLevel: number
    temperature: number
    humanPopulation: number
    animalPopulation: number
    plantPopulation: number
    oceanAcidity: number
    iceCapMelting: number
  }
  pollutionLevel: number
}

interface Lesson {
  title: string
  description: string
  impact: string
  solutions: string[]
  difficulty: 'Easy' | 'Medium' | 'Hard'
  ageGroup: '5-8' | '9-12' | '13+'
  icon: string
  color: string
}

const getLessonForCommand = (command: string, analysis: string, metrics: any, pollutionLevel: number): Lesson => {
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
      difficulty: 'Easy',
      ageGroup: '5-8',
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
      difficulty: 'Easy',
      ageGroup: '5-8',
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
      difficulty: 'Medium',
      ageGroup: '9-12',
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
      difficulty: 'Hard',
      ageGroup: '13+',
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
      difficulty: 'Easy',
      ageGroup: '5-8',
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
      difficulty: 'Medium',
      ageGroup: '9-12',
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
      difficulty: 'Easy',
      ageGroup: '5-8',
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
    difficulty: 'Easy',
    ageGroup: '5-8',
    icon: '🌍',
    color: 'bg-green-600'
  }
}

export default function EducationalPopup({ isOpen, onClose, command, analysis, metrics, pollutionLevel }: EducationalPopupProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const lesson = getLessonForCommand(command, analysis, metrics, pollutionLevel)
  
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0)
    }
  }, [isOpen])
  
  if (!isOpen) return null
  
  const steps = [
    {
      title: "What Happened?",
      content: (
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-4xl mb-2">{lesson.icon}</div>
            <h3 className="text-xl font-bold text-white">{lesson.title}</h3>
          </div>
          <p className="text-gray-300 leading-relaxed">{lesson.description}</p>
          <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-3">
            <h4 className="font-semibold text-red-300 mb-2">🚨 Environmental Impact:</h4>
            <p className="text-red-200 text-sm">{lesson.impact}</p>
          </div>
        </div>
      )
    },
    {
      title: "How Can You Help?",
      content: (
        <div className="space-y-4">
          <div className="text-center mb-4">
            <Heart className="w-8 h-8 text-red-400 mx-auto mb-2" />
            <h3 className="text-xl font-bold text-white">Be an Earth Hero!</h3>
          </div>
          <div className="space-y-3">
            {lesson.solutions.map((solution, index) => (
              <div key={index} className="flex items-start gap-3 bg-green-900/20 border border-green-500/30 rounded-lg p-3">
                <div className="text-lg">{solution.split(' ')[0]}</div>
                <p className="text-green-200 text-sm flex-1">{solution.split(' ').slice(1).join(' ')}</p>
              </div>
            ))}
          </div>
          <div className="bg-blue-900/30 border border-blue-500/50 rounded-lg p-3">
            <h4 className="font-semibold text-blue-300 mb-2">💡 Remember:</h4>
            <p className="text-blue-200 text-sm">Small actions add up! Every time you help the environment, you're making Earth a better place for everyone.</p>
          </div>
        </div>
      )
    },
    {
      title: "Your Action Plan",
      content: (
        <div className="space-y-4">
          <div className="text-center mb-4">
            <Star className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <h3 className="text-xl font-bold text-white">Ready to Make a Difference?</h3>
          </div>
          <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-300 mb-3">🎯 Your Challenge:</h4>
            <div className="space-y-2">
              <p className="text-yellow-200 text-sm">• Choose 2 actions from the list above</p>
              <p className="text-yellow-200 text-sm">• Do them every day for a week</p>
              <p className="text-yellow-200 text-sm">• Tell your friends and family about it</p>
              <p className="text-yellow-200 text-sm">• Keep learning about environmental protection</p>
            </div>
          </div>
          <div className="bg-purple-900/30 border border-purple-500/50 rounded-lg p-3">
            <h4 className="font-semibold text-purple-300 mb-2">📚 Learn More:</h4>
            <p className="text-purple-200 text-sm">Ask your teacher or parents about environmental science, or visit your local library to find books about protecting our planet!</p>
          </div>
        </div>
      )
    }
  ]
  
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Environmental Lesson</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {steps[currentStep].content}
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-700">
          <div className="flex items-center gap-4">
            <div className="flex gap-1">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentStep ? 'bg-blue-500' : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-400">
              Step {currentStep + 1} of {steps.length}
            </span>
          </div>
          
          <div className="flex gap-2">
            {currentStep > 0 && (
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Previous
              </button>
            )}
            
            {currentStep < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                I'm Ready to Help! 🌍
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
