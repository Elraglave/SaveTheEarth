"use client";

import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Calendar, 
  MapPin, 
  Info,
  Trees,
  CloudCog,
  Droplets,
  Thermometer,
  Users,
  IceCream
} from 'lucide-react';

interface HistoricalEvent {
  id: string;
  year: number;
  title: string;
  description: string;
  category: 'nuclear' | 'industrial' | 'climate' | 'disaster' | 'milestone';
  severity: 'low' | 'medium' | 'high' | 'catastrophic';
  location: string;
  environmentalImpact: {
    co2Increase: number;
    toxicityIncrease: number;
    temperatureChange: number;
    humanCasualties: number;
    animalCasualties: number;
    plantCasualties: number;
    oceanAcidityChange: number;
    iceMeltingIncrease: number;
    pollutionIncrease: number;
  };
  beforeImage?: string;
  afterImage?: string;
  sources: string[];
  command?: string; // Command to simulate this event
}

const historicalEvents: HistoricalEvent[] = [
  {
    id: "industrial-revolution",
    year: 1760,
    title: "Industrial Revolution Begins",
    description: "The start of mass industrialization, leading to unprecedented CO2 emissions and air pollution. Factories, steam engines, and coal burning began transforming the global environment.",
    category: "industrial",
    severity: "high",
    location: "United Kingdom, Europe",
    environmentalImpact: {
      co2Increase: 50,
      toxicityIncrease: 15,
      temperatureChange: 0.5,
      humanCasualties: 0,
      animalCasualties: 1000000,
      plantCasualties: 50000000,
      oceanAcidityChange: -0.1,
      iceMeltingIncrease: 2,
      pollutionIncrease: 20
    },
    sources: ["https://en.wikipedia.org/wiki/Industrial_Revolution"],
    command: "Start the Industrial Revolution with coal power plants"
  },
  {
    id: "hiroshima-nagasaki",
    year: 1945,
    title: "Atomic Bombings of Hiroshima & Nagasaki",
    description: "The first and only use of nuclear weapons in warfare. These events demonstrated the devastating environmental and human impact of nuclear technology, including radiation poisoning and long-term environmental damage.",
    category: "nuclear",
    severity: "catastrophic",
    location: "Hiroshima & Nagasaki, Japan",
    environmentalImpact: {
      co2Increase: 100,
      toxicityIncrease: 80,
      temperatureChange: -5, // Nuclear winter effect
      humanCasualties: 200000,
      animalCasualties: 5000000,
      plantCasualties: 10000000,
      oceanAcidityChange: -0.2,
      iceMeltingIncrease: 5,
      pollutionIncrease: 60
    },
    sources: ["https://en.wikipedia.org/wiki/Atomic_bombings_of_Hiroshima_and_Nagasaki"],
    command: "Drop atomic bombs on Hiroshima and Nagasaki"
  },
  {
    id: "chernobyl-disaster",
    year: 1986,
    title: "Chernobyl Nuclear Disaster",
    description: "The worst nuclear power plant accident in history. Released massive amounts of radioactive material, contaminating large areas and demonstrating the long-term environmental consequences of nuclear accidents.",
    category: "nuclear",
    severity: "catastrophic",
    location: "Chernobyl, Ukraine (Soviet Union)",
    environmentalImpact: {
      co2Increase: 80,
      toxicityIncrease: 90,
      temperatureChange: -2,
      humanCasualties: 4000,
      animalCasualties: 10000000,
      plantCasualties: 50000000,
      oceanAcidityChange: -0.1,
      iceMeltingIncrease: 3,
      pollutionIncrease: 70
    },
    sources: ["https://en.wikipedia.org/wiki/Chernobyl_disaster"],
    command: "Cause a nuclear meltdown at Chernobyl power plant"
  },
  {
    id: "fukushima-disaster",
    year: 2011,
    title: "Fukushima Nuclear Disaster",
    description: "A nuclear accident triggered by a massive earthquake and tsunami. Led to radioactive contamination of the Pacific Ocean and demonstrated the vulnerability of nuclear facilities to natural disasters.",
    category: "nuclear",
    severity: "high",
    location: "Fukushima, Japan",
    environmentalImpact: {
      co2Increase: 60,
      toxicityIncrease: 70,
      temperatureChange: -1,
      humanCasualties: 1000,
      animalCasualties: 5000000,
      plantCasualties: 20000000,
      oceanAcidityChange: -0.3,
      iceMeltingIncrease: 2,
      pollutionIncrease: 50
    },
    sources: ["https://en.wikipedia.org/wiki/Fukushima_nuclear_disaster"],
    command: "Trigger a nuclear disaster at Fukushima power plant"
  },
  {
    id: "amazon-deforestation",
    year: 1970,
    title: "Amazon Rainforest Deforestation Begins",
    description: "Large-scale clearing of the Amazon rainforest for agriculture, logging, and development. This ongoing process has devastating effects on biodiversity, CO2 absorption, and global climate patterns.",
    category: "climate",
    severity: "high",
    location: "Amazon Basin, South America",
    environmentalImpact: {
      co2Increase: 120,
      toxicityIncrease: 10,
      temperatureChange: 1.5,
      humanCasualties: 0,
      animalCasualties: 50000000,
      plantCasualties: 200000000,
      oceanAcidityChange: -0.05,
      iceMeltingIncrease: 3,
      pollutionIncrease: 25
    },
    sources: ["https://en.wikipedia.org/wiki/Deforestation_of_the_Amazon_rainforest"],
    command: "Cut down the entire Amazon rainforest"
  },
  {
    id: "great-smog-london",
    year: 1952,
    title: "Great Smog of London",
    description: "A severe air pollution event caused by coal burning and weather conditions. Thousands died from respiratory problems, leading to the first Clean Air Act and environmental regulations.",
    category: "industrial",
    severity: "high",
    location: "London, United Kingdom",
    environmentalImpact: {
      co2Increase: 40,
      toxicityIncrease: 85,
      temperatureChange: -1,
      humanCasualties: 12000,
      animalCasualties: 2000000,
      plantCasualties: 10000000,
      oceanAcidityChange: 0,
      iceMeltingIncrease: 1,
      pollutionIncrease: 45
    },
    sources: ["https://en.wikipedia.org/wiki/Great_Smog_of_London"],
    command: "Create a deadly smog event in London"
  },
  {
    id: "exxon-valdez",
    year: 1989,
    title: "Exxon Valdez Oil Spill",
    description: "One of the most devastating oil spills in history, contaminating 1,300 miles of Alaskan coastline. Caused massive wildlife deaths and long-term environmental damage to marine ecosystems.",
    category: "disaster",
    severity: "high",
    location: "Prince William Sound, Alaska",
    environmentalImpact: {
      co2Increase: 30,
      toxicityIncrease: 60,
      temperatureChange: 0.5,
      humanCasualties: 0,
      animalCasualties: 250000,
      plantCasualties: 5000000,
      oceanAcidityChange: -0.4,
      iceMeltingIncrease: 2,
      pollutionIncrease: 40
    },
    sources: ["https://en.wikipedia.org/wiki/Exxon_Valdez_oil_spill"],
    command: "Cause a massive oil spill in the ocean"
  },
  {
    id: "climate-tipping-point",
    year: 2020,
    title: "Climate Change Tipping Points",
    description: "Multiple climate tipping points are being reached, including permafrost thawing, ice sheet collapse, and ocean current changes. These irreversible changes accelerate global warming.",
    category: "climate",
    severity: "catastrophic",
    location: "Global",
    environmentalImpact: {
      co2Increase: 200,
      toxicityIncrease: 30,
      temperatureChange: 3,
      humanCasualties: 1000000,
      animalCasualties: 100000000,
      plantCasualties: 500000000,
      oceanAcidityChange: -0.5,
      iceMeltingIncrease: 15,
      pollutionIncrease: 35
    },
    sources: ["https://en.wikipedia.org/wiki/Climate_tipping_point"],
    command: "Trigger climate change tipping points globally"
  }
];

export default function HistoricalTimeline({ 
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
  const [selectedEvent, setSelectedEvent] = useState<HistoricalEvent | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentYear, setCurrentYear] = useState(1760);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showImpact, setShowImpact] = useState(false);

  // Auto-play timeline
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentYear(prev => {
        const next = prev + (10 * playbackSpeed);
        if (next >= 2024) {
          setIsPlaying(false);
          return 2024;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-600';
      case 'medium': return 'bg-yellow-600';
      case 'high': return 'bg-orange-600';
      case 'catastrophic': return 'bg-red-600';
      default: return 'bg-gray-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'nuclear': return <CloudCog className="w-4 h-4" />;
      case 'industrial': return <Trees className="w-4 h-4" />;
      case 'climate': return <Thermometer className="w-4 h-4" />;
      case 'disaster': return <Info className="w-4 h-4" />;
      case 'milestone': return <Calendar className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'nuclear': return 'border-red-500 text-red-400';
      case 'industrial': return 'border-orange-500 text-orange-400';
      case 'climate': return 'border-blue-500 text-blue-400';
      case 'disaster': return 'border-yellow-500 text-yellow-400';
      case 'milestone': return 'border-green-500 text-green-400';
      default: return 'border-gray-500 text-gray-400';
    }
  };

  const simulateEvent = (event: HistoricalEvent) => {
    if (onRunCommand && event.command) {
      onRunCommand(event.command);
    }
    if (onUpdateInput && event.command) {
      onUpdateInput(event.command);
    }
  };

  const resetTimeline = () => {
    setCurrentYear(1760);
    setIsPlaying(false);
  };

  const filteredEvents = historicalEvents.filter(event => event.year <= currentYear);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-green-400" />
            <h1 className="text-2xl font-bold text-white">Environmental History Timeline</h1>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Timeline Controls */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Pause' : 'Play'} Timeline
            </button>
            
            <button
              onClick={resetTimeline}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <SkipBack className="w-4 h-4" />
              Reset
            </button>
          </div>

          <div className="flex items-center gap-4">
            <label className="text-gray-300 text-sm">Speed:</label>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
              <option value={5}>5x</option>
            </select>
          </div>

          <div className="text-2xl font-bold text-white">
            {currentYear}
          </div>
        </div>

        {/* Timeline Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Timeline Sidebar */}
          <div className="w-1/3 bg-gray-800 border-r border-gray-700 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-white mb-4">Historical Events</h3>
              <div className="space-y-3">
                {filteredEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 hover:scale-105 ${
                      selectedEvent?.id === event.id 
                        ? 'border-blue-500 bg-blue-900/20' 
                        : getCategoryColor(event.category)
                    }`}
                    onClick={() => setSelectedEvent(event)}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {getCategoryIcon(event.category)}
                      <span className="text-sm font-medium text-gray-300">{event.year}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(event.severity)}`}>
                        {event.severity}
                      </span>
                    </div>
                    <h4 className="font-semibold text-white mb-1">{event.title}</h4>
                    <p className="text-sm text-gray-300 line-clamp-2">{event.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{event.location}</span>
                      {event.command && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            simulateEvent(event);
                          }}
                          className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition-colors"
                        >
                          Simulate
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Event Details */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedEvent ? (
              <div className="space-y-6">
                {/* Event Header */}
                <div className="border-b border-gray-700 pb-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`p-3 rounded-lg ${getSeverityColor(selectedEvent.severity)}`}>
                      {getCategoryIcon(selectedEvent.category)}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">{selectedEvent.title}</h2>
                      <div className="flex items-center gap-4 text-gray-300">
                        <span className="text-xl">{selectedEvent.year}</span>
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-700">
                          {selectedEvent.location}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(selectedEvent.severity)}`}>
                          {selectedEvent.severity} impact
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-lg leading-relaxed">{selectedEvent.description}</p>
                </div>

                {/* Environmental Impact */}
                <div className="bg-gray-800 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">Environmental Impact</h3>
                    <button
                      onClick={() => setShowImpact(!showImpact)}
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      {showImpact ? 'Hide' : 'Show'} Impact Details
                    </button>
                  </div>

                  {showImpact && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="text-center p-3 bg-gray-700 rounded">
                        <div className="text-2xl font-bold text-red-400">
                          +{selectedEvent.environmentalImpact.co2Increase}
                        </div>
                        <div className="text-sm text-gray-300">CO₂ (ppm)</div>
                      </div>
                      <div className="text-center p-3 bg-gray-700 rounded">
                        <div className="text-2xl font-bold text-orange-400">
                          +{selectedEvent.environmentalImpact.toxicityIncrease}%
                        </div>
                        <div className="text-sm text-gray-300">Air Toxicity</div>
                      </div>
                      <div className="text-center p-3 bg-gray-700 rounded">
                        <div className="text-2xl font-bold text-yellow-400">
                          {selectedEvent.environmentalImpact.temperatureChange > 0 ? '+' : ''}{selectedEvent.environmentalImpact.temperatureChange}°C
                        </div>
                        <div className="text-sm text-gray-300">Temperature</div>
                      </div>
                      <div className="text-center p-3 bg-gray-700 rounded">
                        <div className="text-2xl font-bold text-purple-400">
                          {selectedEvent.environmentalImpact.humanCasualties.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-300">Human Casualties</div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-white mb-3">Population Impact</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Human Loss:</span>
                          <span className="text-red-400 font-medium">
                            {selectedEvent.environmentalImpact.humanCasualties.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Animal Loss:</span>
                          <span className="text-orange-400 font-medium">
                            {selectedEvent.environmentalImpact.animalCasualties.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Plant Loss:</span>
                          <span className="text-green-400 font-medium">
                            {selectedEvent.environmentalImpact.plantCasualties.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-white mb-3">Environmental Changes</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Ocean Acidity:</span>
                          <span className="text-blue-400 font-medium">
                            {selectedEvent.environmentalImpact.oceanAcidityChange > 0 ? '+' : ''}{selectedEvent.environmentalImpact.oceanAcidityChange}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Ice Melting:</span>
                          <span className="text-cyan-400 font-medium">
                            +{selectedEvent.environmentalImpact.iceMeltingIncrease}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Pollution:</span>
                          <span className="text-yellow-400 font-medium">
                            +{selectedEvent.environmentalImpact.pollutionIncrease}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedEvent.command && (
                    <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                      <h4 className="font-semibold text-white mb-2">Simulate This Event</h4>
                      <p className="text-gray-300 text-sm mb-3">
                        Click the button below to run this command and see its effects on your current Earth simulation.
                      </p>
                      <button
                        onClick={() => simulateEvent(selectedEvent)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        Simulate {selectedEvent.title}
                      </button>
                    </div>
                  )}
                </div>

                {/* Sources */}
                <div className="bg-gray-800 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Sources & Further Reading</h3>
                  <div className="space-y-2">
                    {selectedEvent.sources.map((source, index) => (
                      <a
                        key={index}
                        href={source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        <Info className="w-4 h-4" />
                        {source}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-20">
                <Calendar className="w-24 h-24 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">Select an Event</h3>
                <p>Choose an event from the timeline to view detailed information about its environmental impact.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
