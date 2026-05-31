const literaryGIS = require('./literaryGISCore');
const geotagger = require('./structuredTextGeotagger');

class SpatialNarrativeTimeline {
  constructor() {
    this.gis = literaryGIS;
    this.geotagger = geotagger;
    this.timelineCache = new Map();
  }

  async initialize() {
    await this.gis.initialize();
  }

  async buildSpatialNarrative(playId, scenes, textData = [], options = {}) {
    const cacheKey = this.buildCacheKey(playId, options);
    
    if (this.timelineCache.has(cacheKey) && !options.forceRebuild) {
      console.log(`使用缓存的空间叙事时间线: ${playId}`);
      return this.timelineCache.get(cacheKey);
    }

    const baseAnalysis = await this.gis.analyzePlaySpatialNarrative(playId, scenes);
    
    let geotaggedTexts = [];
    if (textData && textData.length > 0) {
      const batchResult = await this.geotagger.batchGeotag(playId, textData, {
        includeVariantInfo: true,
        includeNetwork: true
      });
      geotaggedTexts = batchResult.results;
    }

    const enhancedTimeline = this.enhanceTimelineWithTexts(
      baseAnalysis.spatialTimeline,
      geotaggedTexts
    );

    const spatialNarrative = {
      ...baseAnalysis,
      geotaggedTexts: geotaggedTexts,
      textStructure: textData.length > 0 
        ? this.geotagger.getFullTextStructure(playId)
        : null,
      enhancedTimeline: enhancedTimeline,
      spatialLayers: this.buildSpatialLayers(baseAnalysis, geotaggedTexts),
      temporalMetrics: this.calculateTemporalMetrics(enhancedTimeline),
      narrativeAnnotations: this.generateNarrativeAnnotations(enhancedTimeline, baseAnalysis),
      variantAnalysis: this.aggregateVariantAnalysis(geotaggedTexts),
      metadata: {
        playId: playId,
        builtAt: new Date().toISOString(),
        version: '2.0.0',
        options: options
      }
    };

    this.timelineCache.set(cacheKey, spatialNarrative);
    return spatialNarrative;
  }

  buildCacheKey(playId, options) {
    const optStr = JSON.stringify(options);
    return `${playId}-${Buffer.from(optStr).toString('base64').substring(0, 16)}`;
  }

  enhanceTimelineWithTexts(timeline, geotaggedTexts) {
    return timeline.map(entry => {
      const sceneTexts = geotaggedTexts.filter(t => 
        t.act === entry.act && t.scene === entry.scene
      );
      
      const allMentions = sceneTexts.flatMap(t => t.geotagging.uniqueLocations);
      const textLocationMap = new Map();
      
      allMentions.forEach(loc => {
        const key = loc.name;
        if (!textLocationMap.has(key)) {
          textLocationMap.set(key, {
            ...loc,
            textMentionCount: 0,
            speakers: new Set()
          });
        }
        const entryData = textLocationMap.get(key);
        entryData.textMentionCount += loc.mentionCount;
      });
      
      sceneTexts.forEach(t => {
        if (t.speaker) {
          t.mentionedLocations.forEach(loc => {
            const entryData = textLocationMap.get(loc);
            if (entryData) entryData.speakers.add(t.speaker);
          });
        }
      });
      
      const textLocations = Array.from(textLocationMap.values())
        .map(l => ({
          ...l,
          speakers: Array.from(l.speakers)
        }))
        .sort((a, b) => b.textMentionCount - a.textMentionCount);
      
      return {
        ...entry,
        sceneTexts: sceneTexts,
        textDerivedLocations: textLocations,
        combinedLocations: this.mergeLocationData(
          entry.primaryLocation ? [entry.primaryLocation] : [],
          entry.additionalLocations,
          textLocations
        ),
        textDensity: sceneTexts.length,
        textualSpatialSignificance: sceneTexts.reduce(
          (sum, t) => sum + t.spatialSignificance, 0
        ) / Math.max(1, sceneTexts.length)
      };
    });
  }

  mergeLocationData(primary, additional, textDerived) {
    const merged = new Map();
    
    const addLocation = (loc, source) => {
      const key = loc.name;
      if (!merged.has(key)) {
        merged.set(key, {
          ...loc,
          sources: new Set(),
          mentionCount: 0,
          textMentionCount: 0
        });
      }
      const entry = merged.get(key);
      entry.sources.add(source);
      if (source === 'scene_metadata') {
        entry.mentionCount++;
      }
      if (source === 'text_analysis' && loc.textMentionCount) {
        entry.textMentionCount += loc.textMentionCount;
      }
    };
    
    primary.forEach(loc => addLocation(loc, 'scene_metadata'));
    additional.forEach(loc => addLocation(loc, 'scene_metadata'));
    textDerived.forEach(loc => addLocation(loc, 'text_analysis'));
    
    return Array.from(merged.values())
      .map(l => ({
        ...l,
        sources: Array.from(l.sources),
        totalMentions: l.mentionCount + l.textMentionCount
      }))
      .sort((a, b) => b.totalMentions - a.totalMentions);
  }

  buildSpatialLayers(baseAnalysis, geotaggedTexts) {
    const layers = {
      sceneLocations: baseAnalysis.spatialHeatmap,
      textLocations: this.buildTextLocationLayer(geotaggedTexts),
      movementPaths: this.buildMovementPathLayer(baseAnalysis.spatialTimeline),
      narrativeZones: this.buildNarrativeZoneLayer(baseAnalysis.narrativeArc),
      symbolicLocations: this.identifySymbolicLocations(baseAnalysis)
    };
    
    return layers;
  }

  buildTextLocationLayer(geotaggedTexts) {
    const locationMap = new Map();
    
    geotaggedTexts.forEach(text => {
      text.geotagging.uniqueLocations.forEach(loc => {
        const key = loc.name;
        if (!locationMap.has(key)) {
          locationMap.set(key, {
            ...loc,
            textCount: 0,
            totalMentions: 0,
            speakers: new Set(),
            firstMention: Infinity,
            lastMention: -1,
            acts: new Set(),
            scenes: new Set()
          });
        }
        
        const entry = locationMap.get(key);
        entry.textCount++;
        entry.totalMentions += loc.mentionCount;
        entry.firstMention = Math.min(entry.firstMention, text.lineNumber);
        entry.lastMention = Math.max(entry.lastMention, text.lineNumber);
        entry.acts.add(text.act);
        entry.scenes.add(`${text.act}.${text.scene}`);
        
        if (text.speaker) {
          entry.speakers.add(text.speaker);
        }
      });
    });
    
    return Array.from(locationMap.values())
      .map(l => ({
        ...l,
        speakers: Array.from(l.speakers),
        acts: Array.from(l.acts),
        scenes: Array.from(l.scenes),
        spread: l.lastMention - l.firstMention
      }))
      .sort((a, b) => b.totalMentions - a.totalMentions);
  }

  buildMovementPathLayer(timeline) {
    const paths = [];
    let pathId = 0;
    
    for (let i = 1; i < timeline.length; i++) {
      const prev = timeline[i - 1];
      const curr = timeline[i];
      
      if (prev.primaryLocation && curr.primaryLocation && 
          prev.primaryLocation.name !== curr.primaryLocation.name) {
        paths.push({
          id: `path_${pathId++}`,
          from: prev.primaryLocation,
          to: curr.primaryLocation,
          fromScene: { act: prev.act, scene: prev.scene, sequence: prev.sequence },
          toScene: { act: curr.act, scene: curr.scene, sequence: curr.sequence },
          distance: this.gis.calculateDistance(
            prev.primaryLocation.lat, prev.primaryLocation.lng,
            curr.primaryLocation.lat, curr.primaryLocation.lng
          ),
          narrativeType: curr.narrativeType,
          significance: this.gis.calculateTransitionSignificance(i, timeline.length),
          description: prev.description && curr.description
            ? `${prev.description.substring(0, 30)}... → ${curr.description.substring(0, 30)}...`
            : null
        });
      }
    }
    
    return paths;
  }

  buildNarrativeZoneLayer(narrativeArc) {
    const zones = [];
    
    Object.entries(narrativeArc.phases).forEach(([phase, entries]) => {
      if (entries.length > 0) {
        const locations = new Set();
        entries.forEach(e => {
          if (e.primaryLocation) locations.add(e.primaryLocation.name);
        });
        
        zones.push({
          phase: phase,
          startScene: entries[0],
          endScene: entries[entries.length - 1],
          sceneCount: entries.length,
          locations: Array.from(locations),
          avgIntensity: entries.reduce((sum, e) => sum + e.intensity, 0) / entries.length
        });
      }
    });
    
    return zones;
  }

  identifySymbolicLocations(baseAnalysis) {
    const symbolic = [];
    const heatmap = baseAnalysis.spatialHeatmap;
    
    heatmap.forEach(loc => {
      const narrativeTypes = loc.narrativeTypes || [];
      const spanAcrossPhases = narrativeTypes.length >= 3;
      const highIntensity = loc.intensity > 20;
      const earlyAppearance = loc.firstAppearance < heatmap.length * 0.3;
      const lateAppearance = loc.lastAppearance > heatmap.length * 0.7;
      const spansWholeNarrative = earlyAppearance && lateAppearance;
      
      if (spanAcrossPhases || (highIntensity && spansWholeNarrative)) {
        symbolic.push({
          ...loc,
          symbolicSignificance: this.calculateSymbolicSignificance(loc, heatmap.length),
          evidence: {
            spanAcrossPhases,
            highIntensity,
            spansWholeNarrative,
            earlyAppearance,
            lateAppearance
          }
        });
      }
    });
    
    return symbolic.sort((a, b) => b.symbolicSignificance - a.symbolicSignificance);
  }

  calculateSymbolicSignificance(loc, totalScenes) {
    let significance = 0;
    
    significance += (loc.sceneCount / totalScenes) * 0.4;
    significance += (loc.intensity / 100) * 0.3;
    significance += ((loc.narrativeTypes?.length || 0) / 5) * 0.3;
    
    return Math.min(1, significance);
  }

  calculateTemporalMetrics(timeline) {
    const transitions = timeline.filter(t => t.locationChange);
    
    return {
      totalScenes: timeline.length,
      locationChanges: transitions.length,
      averageScenesPerLocation: timeline.length / Math.max(1, new Set(
        timeline.filter(t => t.primaryLocation).map(t => t.primaryLocation.name)
      ).size),
      transitionFrequency: transitions.length / Math.max(1, timeline.length),
      byAct: this.calculateActMetrics(timeline),
      movementRhythm: this.analyzeMovementRhythm(transitions, timeline.length)
    };
  }

  calculateActMetrics(timeline) {
    const byAct = new Map();
    
    timeline.forEach(entry => {
      const act = entry.act;
      if (!byAct.has(act)) {
        byAct.set(act, {
          act: act,
          scenes: 0,
          locations: new Set(),
          transitions: 0,
          avgSpatialSignificance: 0
        });
      }
      
      const metrics = byAct.get(act);
      metrics.scenes++;
      if (entry.primaryLocation) metrics.locations.add(entry.primaryLocation.name);
      if (entry.locationChange) metrics.transitions++;
      metrics.avgSpatialSignificance += entry.textualSpatialSignificance || 0;
    });
    
    const result = [];
    for (const [act, metrics] of byAct.entries()) {
      result.push({
        ...metrics,
        locations: Array.from(metrics.locations),
        avgSpatialSignificance: metrics.avgSpatialSignificance / metrics.scenes
      });
    }
    
    return result.sort((a, b) => a.act - b.act);
  }

  analyzeMovementRhythm(transitions, totalScenes) {
    const rhythm = {
      early: 0,
      middle: 0,
      late: 0
    };
    
    transitions.forEach(t => {
      const position = t.sequence / totalScenes;
      if (position < 0.33) rhythm.early++;
      else if (position < 0.66) rhythm.middle++;
      else rhythm.late++;
    });
    
    return rhythm;
  }

  generateNarrativeAnnotations(timeline, baseAnalysis) {
    const annotations = [];
    let annotationId = 0;
    
    baseAnalysis.narrativeArc.keyMoments.forEach(moment => {
      annotations.push({
        id: `anno_${annotationId++}`,
        type: 'key_moment',
        act: moment.act,
        scene: moment.scene,
        sequence: moment.sequence,
        location: moment.primaryLocation,
        description: moment.description,
        intensity: moment.intensity,
        priority: 'high'
      });
    });
    
    baseAnalysis.narrativeArc.spatialPivotPoints.forEach(pivot => {
      annotations.push({
        id: `anno_${annotationId++}`,
        type: 'spatial_pivot',
        act: pivot.act,
        scene: pivot.scene,
        temporaryLocation: pivot.temporaryLocation,
        surroundingLocation: pivot.surroundingLocation,
        description: `空间转场: ${pivot.temporaryLocation?.name}`,
        significance: pivot.significance,
        priority: 'medium'
      });
    });
    
    timeline.forEach((entry, idx) => {
      if (entry.locationChange && entry.spatialTransition) {
        if (entry.spatialTransition.distance > 200) {
          annotations.push({
            id: `anno_${annotationId++}`,
            type: 'long_distance_move',
            act: entry.act,
            scene: entry.scene,
            from: entry.fromLocation,
            to: entry.toLocation,
            distance: entry.spatialTransition.distance,
            description: `远距离移动: ${entry.fromLocation?.name} → ${entry.toLocation?.name}`,
            priority: 'medium'
          });
        }
      }
    });
    
    baseAnalysis.movementPatterns.circularPatterns.forEach((pattern, idx) => {
      annotations.push({
        id: `anno_${annotationId++}`,
        type: 'circular_narrative',
        location: pattern.location,
        cycle: pattern.cycle,
        startIndex: pattern.startIndex,
        endIndex: pattern.endIndex,
        description: `循环叙事: ${pattern.location} 出现循环`,
        priority: 'low'
      });
    });
    
    return annotations.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  aggregateVariantAnalysis(geotaggedTexts) {
    const variantStats = {
      totalVariantMentions: 0,
      byType: {},
      byPeriod: {},
      byLocation: {},
      examples: []
    };
    
    geotaggedTexts.forEach(text => {
      if (text.variantAnalysis) {
        variantStats.totalVariantMentions += text.variantAnalysis.totalVariantsUsed;
        
        Object.entries(text.variantAnalysis.byType || {}).forEach(([type, count]) => {
          variantStats.byType[type] = (variantStats.byType[type] || 0) + count;
        });
        
        Object.entries(text.variantAnalysis.byPeriod || {}).forEach(([period, count]) => {
          variantStats.byPeriod[period] = (variantStats.byPeriod[period] || 0) + count;
        });
        
        (text.variantAnalysis.examples || []).forEach(ex => {
          const locKey = ex.canonicalName;
          if (!variantStats.byLocation[locKey]) {
            variantStats.byLocation[locKey] = {
              canonicalName: ex.canonicalName,
              count: 0,
              variants: new Set()
            };
          }
          variantStats.byLocation[locKey].count++;
          variantStats.byLocation[locKey].variants.add(ex.matchedText);
          
          if (variantStats.examples.length < 10) {
            variantStats.examples.push({
              ...ex,
              act: text.act,
              scene: text.scene,
              lineNumber: text.lineNumber
            });
          }
        });
      }
    });
    
    Object.keys(variantStats.byLocation).forEach(key => {
      variantStats.byLocation[key].variants = Array.from(variantStats.byLocation[key].variants);
    });
    
    return variantStats;
  }

  getTimeline(playId, options = {}) {
    const cacheKey = this.buildCacheKey(playId, options);
    return this.timelineCache.get(cacheKey) || null;
  }

  searchTimeline(playId, query) {
    const timeline = this.getTimeline(playId);
    if (!timeline) return [];
    
    const results = [];
    const queryLower = query.toLowerCase();
    
    timeline.enhancedTimeline.forEach(entry => {
      const textMatch = entry.description?.toLowerCase().includes(queryLower);
      const locationMatch = entry.combinedLocations?.some(l => 
        l.name.toLowerCase().includes(queryLower) ||
        l.name_cn.includes(query)
      );
      const speakerMatch = entry.sceneTexts?.some(t => 
        t.speaker?.toLowerCase().includes(queryLower)
      );
      
      if (textMatch || locationMatch || speakerMatch) {
        results.push({
          act: entry.act,
          scene: entry.scene,
          sequence: entry.sequence,
          description: entry.description,
          primaryLocation: entry.primaryLocation,
          matchedLocations: entry.combinedLocations?.filter(l =>
            l.name.toLowerCase().includes(queryLower) ||
            l.name_cn.includes(query)
          ) || []
        });
      }
    });
    
    return results;
  }

  exportForVisualization(playId) {
    const timeline = this.getTimeline(playId);
    if (!timeline) return null;
    
    return {
      playId: playId,
      locations: timeline.spatialLayers.sceneLocations.map(l => ({
        id: l.id,
        name: l.name,
        name_cn: l.name_cn,
        lat: l.lat,
        lng: l.lng,
        country: l.country,
        intensity: l.intensity,
        sceneCount: l.sceneCount,
        normalizedCount: l.intensity / 100
      })),
      paths: timeline.spatialLayers.movementPaths.map(p => ({
        from: { name: p.from.name, lat: p.from.lat, lng: p.from.lng },
        to: { name: p.to.name, lat: p.to.lat, lng: p.to.lng },
        significance: p.significance
      })),
      timeline: timeline.enhancedTimeline.map(t => ({
        sequence: t.sequence,
        act: t.act,
        scene: t.scene,
        location: t.primaryLocation,
        narrativeType: t.narrativeType,
        description: t.description
      })),
      heatmap: timeline.spatialLayers.sceneLocations.map(l => ({
        name: l.name,
        name_cn: l.name_cn,
        count: l.sceneCount,
        intensity: l.intensity
      }))
    };
  }

  getStats() {
    return {
      cachedTimelines: this.timelineCache.size,
      gisStats: this.gis.getStats(),
      geotaggerStats: this.geotagger.getStats()
    };
  }

  clearCache() {
    this.timelineCache.clear();
    this.geotagger.clearCache();
  }
}

const spatialTimeline = new SpatialNarrativeTimeline();

module.exports = spatialTimeline;
module.exports.SpatialNarrativeTimeline = SpatialNarrativeTimeline;
