"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Info } from 'lucide-react';

interface MetricsPanelProps {
  metrics: {
    co2Level: number;
    toxicityLevel: number;
    temperature: number;
    humanPopulation: number;
    animalPopulation: number;
    plantPopulation: number;
    oceanAcidity: number;
    iceCapMelting: number;
  };
  pollutionLevel: number;
}

export default function MetricsPanel({ metrics, pollutionLevel }: MetricsPanelProps) {
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [tooltipDirection, setTooltipDirection] = useState<'top' | 'bottom' | 'left' | 'right'>('top');
  const metricRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const leaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getMetricColor = (value: number, metric: string) => {
    switch (metric) {
      case 'co2':
        if (value < 350) return 'text-green-400';
        if (value < 400) return 'text-yellow-400';
        return 'text-red-400';
      case 'toxicity':
        if (value < 30) return 'text-green-400';
        if (value < 60) return 'text-yellow-400';
        return 'text-red-400';
      case 'temperature':
        if (value < 14) return 'text-blue-400';
        if (value < 16) return 'text-yellow-400';
        return 'text-red-400';
      case 'population':
        if (value < 7) return 'text-green-400';
        if (value < 9) return 'text-yellow-400';
        return 'text-red-400';
      case 'oceanAcidity':
        if (value < 8.0) return 'text-green-400';
        if (value < 8.1) return 'text-yellow-400';
        return 'text-red-400';
      case 'iceCapMelting':
        if (value < 20) return 'text-blue-400';
        if (value < 40) return 'text-yellow-400';
        return 'text-red-400';
      default:
        return 'text-gray-300';
    }
  };

  const calculateTooltipPosition = useCallback((metricKey: string, direction: 'top' | 'bottom' | 'left' | 'right') => {
    const metricElement = metricRefs.current[metricKey];
    if (!metricElement) return { x: 0, y: 0 };

    const rect = metricElement.getBoundingClientRect();
    const tooltipWidth = 256; // w-64 = 16rem = 256px
    const tooltipHeight = 120; // Approximate height
    const margin = 8; // mb-2 = 8px

    let x = 0;
    let y = 0;

    switch (direction) {
      case 'top':
        x = rect.left + (rect.width / 2) - (tooltipWidth / 2);
        y = rect.top - tooltipHeight - margin;
        break;
      case 'bottom':
        x = rect.left + (rect.width / 2) - (tooltipWidth / 2);
        y = rect.bottom + margin;
        break;
      case 'left':
        x = rect.left - tooltipWidth - margin;
        y = rect.top + (rect.height / 2) - (tooltipHeight / 2);
        break;
      case 'right':
        x = rect.right + margin;
        y = rect.top + (rect.height / 2) - (tooltipHeight / 2);
        break;
    }

    // Adjust for screen boundaries
    if (x < 0) x = 8; // Left margin
    if (x + tooltipWidth > window.innerWidth) x = window.innerWidth - tooltipWidth - 8; // Right margin
    if (y < 0) y = 8; // Top margin
    if (y + tooltipHeight > window.innerHeight) y = window.innerHeight - tooltipHeight - 8; // Bottom margin

    return { x, y };
  }, []);

  const determineTooltipDirection = useCallback((metricKey: string) => {
    const metricElement = metricRefs.current[metricKey];
    if (!metricElement) return 'top';

    const rect = metricElement.getBoundingClientRect();
    const tooltipHeight = 120;
    const tooltipWidth = 256;
    const margin = 8;

    // Check available space in each direction
    const spaceAbove = rect.top - tooltipHeight - margin;
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceLeft = rect.left - tooltipWidth - margin;
    const spaceRight = window.innerWidth - rect.right - margin;

    // Prioritize directions based on available space
    if (spaceAbove >= 0) return 'top';
    if (spaceBelow >= 0) return 'bottom';
    if (spaceRight >= 0) return 'right';
    if (spaceLeft >= 0) return 'left';
    
    // Default to top if no space available
    return 'top';
  }, []);

  const handleMetricHover = useCallback((metricKey: string) => {
    // Clear any existing timeout
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    
    setHoveredMetric(metricKey);
    const direction = determineTooltipDirection(metricKey);
    setTooltipDirection(direction);
    
    // Use setTimeout to ensure the direction is set before calculating position
    setTimeout(() => {
      const position = calculateTooltipPosition(metricKey, direction);
      setTooltipPosition(position);
    }, 0);
  }, [determineTooltipDirection, calculateTooltipPosition]);

  const handleMetricLeave = useCallback(() => {
    // Set a small delay before hiding the tooltip
    leaveTimeoutRef.current = setTimeout(() => {
      setHoveredMetric(null);
    }, 100); // 100ms delay
  }, []);

  const handleTooltipEnter = useCallback(() => {
    // Clear the timeout when entering the tooltip
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
  }, []);

  const handleTooltipLeave = useCallback(() => {
    // Hide the tooltip when leaving it
    setHoveredMetric(null);
  }, []);

  const setMetricRef = useCallback((metricKey: string) => (el: HTMLDivElement | null) => {
    metricRefs.current[metricKey] = el;
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, []);

  const getTooltipClasses = (direction: string) => {
    switch (direction) {
      case 'top':
        return 'bottom-full left-1/2 transform -translate-x-1/2 mb-2';
      case 'bottom':
        return 'top-full left-1/2 transform -translate-x-1/2 mt-2';
      case 'left':
        return 'right-full top-1/2 transform -translate-y-1/2 mr-2';
      case 'right':
        return 'left-full top-1/2 transform -translate-y-1/2 ml-2';
      default:
        return 'bottom-full left-1/2 transform -translate-x-1/2 mb-2';
    }
  };

  const getTooltipArrow = (direction: string) => {
    switch (direction) {
      case 'top':
        return 'top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800';
      case 'bottom':
        return 'bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-800';
      case 'left':
        return 'left-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-l-4 border-transparent border-l-gray-800';
      case 'right':
        return 'right-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-800';
      default:
        return 'top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800';
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 text-white">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-xl font-bold">Environmental Metrics</h3>
        <div className="relative group">
          <Info className="w-5 h-5 text-blue-400 cursor-help" />
          <div className="absolute bottom-full left-0 mb-2 p-2 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50 w-48 text-sm opacity-0 group-hover:opacity-100 transition-opacity">
            Hover over metrics for educational info
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {/* CO2 Levels */}
        <div 
          ref={setMetricRef('co2')}
          className="relative"
          onMouseEnter={() => handleMetricHover('co2')}
          onMouseLeave={handleMetricLeave}
        >
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">CO₂ Levels</span>
              <span className={`text-lg font-bold min-w-[4rem] text-right ${getMetricColor(metrics.co2Level, 'co2')}`}>
                {metrics.co2Level.toFixed(0)} ppm
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  getMetricColor(metrics.co2Level, 'co2').replace('text-', 'bg-')
                }`}
                style={{ width: `${Math.min((metrics.co2Level / 500) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Toxicity */}
        <div 
          ref={setMetricRef('toxicity')}
          className="relative"
          onMouseEnter={() => handleMetricHover('toxicity')}
          onMouseLeave={handleMetricLeave}
        >
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">Toxicity</span>
              <span className={`text-lg font-bold min-w-[3rem] text-right ${getMetricColor(metrics.toxicityLevel, 'toxicity')}`}>
                {metrics.toxicityLevel.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  getMetricColor(metrics.toxicityLevel, 'toxicity').replace('text-', 'bg-')
                }`}
                style={{ width: `${metrics.toxicityLevel}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Temperature */}
        <div 
          ref={setMetricRef('temperature')}
          className="relative"
          onMouseEnter={() => handleMetricHover('temperature')}
          onMouseLeave={handleMetricLeave}
        >
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">Temperature</span>
              <span className={`text-lg font-bold min-w-[4rem] text-right ${getMetricColor(metrics.temperature, 'temperature')}`}>
                {metrics.temperature.toFixed(1)}°C
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  getMetricColor(metrics.temperature, 'temperature').replace('text-', 'bg-')
                }`}
                style={{ width: `${Math.min(((metrics.temperature - 10) / 10) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Population */}
        <div 
          ref={setMetricRef('population')}
          className="relative"
          onMouseEnter={() => handleMetricHover('population')}
          onMouseLeave={handleMetricLeave}
        >
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">Population</span>
              <span className={`text-lg font-bold min-w-[4rem] text-right ${getMetricColor(metrics.humanPopulation / 1000000000, 'population')}`}>
                {(metrics.humanPopulation / 1000000000).toFixed(1)}B
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  getMetricColor(metrics.humanPopulation / 1000000000, 'population').replace('text-', 'bg-')
                }`}
                style={{ width: `${Math.min((metrics.humanPopulation / 1000000000 / 12) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Ocean Acidity */}
        <div 
          ref={setMetricRef('oceanAcidity')}
          className="relative"
          onMouseEnter={() => handleMetricHover('oceanAcidity')}
          onMouseLeave={handleMetricLeave}
        >
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">Ocean pH</span>
              <span className={`text-lg font-bold min-w-[3rem] text-right ${getMetricColor(metrics.oceanAcidity, 'oceanAcidity')}`}>
                {metrics.oceanAcidity.toFixed(2)}
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  getMetricColor(metrics.oceanAcidity, 'oceanAcidity').replace('text-', 'bg-')
                }`}
                style={{ width: `${Math.min(((8.2 - metrics.oceanAcidity) / 0.5) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Ice Cap Melting */}
        <div 
          ref={setMetricRef('iceCapMelting')}
          className="relative"
          onMouseEnter={() => handleMetricHover('iceCapMelting')}
          onMouseLeave={handleMetricLeave}
        >
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400">Ice Loss</span>
              <span className={`text-lg font-bold min-w-[3rem] text-right ${getMetricColor(metrics.iceCapMelting, 'iceCapMelting')}`}>
                {metrics.iceCapMelting.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  getMetricColor(metrics.iceCapMelting, 'iceCapMelting').replace('text-', 'bg-')
                }`}
                style={{ width: `${metrics.iceCapMelting}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Tooltip Container */}
      {hoveredMetric && (
        <div 
          className="fixed z-50"
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y,
          }}
          onMouseEnter={handleTooltipEnter}
          onMouseLeave={handleTooltipLeave}
        >
          <div className="bg-gray-800 border border-gray-600 rounded-lg shadow-lg p-3 w-64">
            {/* Tooltip Arrow */}
            <div className={getTooltipArrow(tooltipDirection)}></div>
            
            {/* Tooltip Content */}
            {hoveredMetric === 'co2' && (
              <>
                <h4 className="font-semibold text-white mb-2">Carbon Dioxide (CO₂)</h4>
                <p className="text-sm text-gray-300 mb-2">
                  CO₂ is a greenhouse gas that traps heat in Earth's atmosphere. Pre-industrial levels were around 280 ppm. 
                  Current levels are at <span className="text-red-400 font-bold">425 ppm</span> - far above safe thresholds.
                </p>
                <div className="text-xs text-gray-400">
                  <p>• 280-350 ppm: Pre-industrial to safe levels</p>
                  <p>• 350-400 ppm: Concerning levels</p>
                  <p>• 400+ ppm: <span className="text-red-400 font-bold">DANGEROUS - Current crisis level</span></p>
                  <p className="text-yellow-400 mt-2">⚠️ We're currently 75 ppm above safe levels!</p>
                </div>
              </>
            )}

            {hoveredMetric === 'toxicity' && (
              <>
                <h4 className="font-semibold text-white mb-2">Environmental Toxicity</h4>
                <p className="text-sm text-gray-300 mb-2">
                  Toxicity measures harmful substances in air, water, and soil. High levels can harm wildlife, 
                  plants, and human health.
                </p>
                <div className="text-xs text-gray-400">
                  <p>• 0-30%: Safe levels</p>
                  <p>• 30-60%: Moderate concern</p>
                  <p>• 60%+: High risk</p>
                </div>
              </>
            )}

            {hoveredMetric === 'temperature' && (
              <>
                <h4 className="font-semibold text-white mb-2">Global Temperature</h4>
                <p className="text-sm text-gray-300 mb-2">
                  Global average temperature affects weather patterns, sea levels, and ecosystems. 
                  Even small increases can have significant impacts.
                </p>
                <div className="text-xs text-gray-400">
                  <p>• 10-14°C: Historical average</p>
                  <p>• 14-16°C: Above average</p>
                  <p>• 16°C+: Concerning levels</p>
                </div>
              </>
            )}

            {hoveredMetric === 'population' && (
              <>
                <h4 className="font-semibold text-white mb-2">Global Population</h4>
                <p className="text-sm text-gray-300 mb-2">
                  World population affects resource consumption, pollution, and environmental impact. 
                  Sustainable growth is crucial for Earth's future.
                </p>
                <div className="text-xs text-gray-400">
                  <p>• 0-7B: Sustainable levels</p>
                  <p>• 7-9B: High pressure</p>
                  <p>• 9B+: Critical levels</p>
                </div>
              </>
            )}

            {hoveredMetric === 'oceanAcidity' && (
              <>
                <h4 className="font-semibold text-white mb-2">Ocean Acidification</h4>
                <p className="text-sm text-gray-300 mb-2">
                  Ocean pH measures acidity. Lower pH (more acidic) harms marine life, especially 
                  creatures with calcium carbonate shells.
                </p>
                <div className="text-xs text-gray-400">
                  <p>• 8.0-8.2: Normal levels</p>
                  <p>• 7.9-8.0: Concerning</p>
                  <p>• Below 7.9: Dangerous</p>
                </div>
              </>
            )}

            {hoveredMetric === 'iceCapMelting' && (
              <>
                <h4 className="font-semibold text-white mb-2">Polar Ice Cap Melting</h4>
                <p className="text-sm text-gray-300 mb-2">
                  Melting ice caps contribute to sea level rise and climate change. Ice reflects sunlight, 
                  so less ice means more heat absorption.
                </p>
                <div className="text-xs text-gray-400">
                  <p>• 0-20%: Normal melting</p>
                  <p>• 20-40%: Accelerated loss</p>
                  <p>• 40%+: Critical levels</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 