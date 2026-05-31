const natural = require('natural');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const placeVariantMapper = require('./placeVariantMapper');

const tokenizer = new natural.WordTokenizer();
const dbPath = path.join(__dirname, '..', '..', 'database', 'shakespeare.db');

class LiteraryGIS {
  constructor() {
    this.variantMapper = placeVariantMapper;
    this.locationRegistry = new Map();
    this.db = null;
    this.initialized = false;
    
    this.narrativeTypes = {
      EXPOSITION: 'exposition',
      RISING_ACTION: 'rising_action',
      CLIMAX: 'climax',
      FALLING_ACTION: 'falling_action',
      RESOLUTION: 'resolution'
    };
    
    this.locationRoles = {
      PRIMARY: 'primary',
      SECONDARY: 'secondary',
      MENTIONED: 'mentioned',
      SYMBOLIC: 'symbolic'
    };
  }

  async initialize() {
    if (this.initialized) return;
    
    await this.loadLocationData();
    this.initialized = true;
    console.log(`文学GIS框架已初始化: ${this.locationRegistry.size} 个地点, ${this.variantMapper.getStats().totalVariants} 个地名变体`);
  }

  loadLocationData() {
    return new Promise((resolve, reject) => {
      const db = new sqlite3.Database(dbPath);
      db.all('SELECT id, name, name_cn, lat, lng, country, historical_name FROM locations', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          rows.forEach(loc => {
            const enhancedLoc = this.enhanceLocationWithVariants(loc);
            this.locationRegistry.set(loc.name.toLowerCase(), enhancedLoc);
            if (loc.historical_name) {
              this.locationRegistry.set(loc.historical_name.toLowerCase(), enhancedLoc);
            }
          });
          console.log(`文学GIS: 已加载 ${this.locationRegistry.size} 个地点条目`);
          resolve();
        }
        db.close();
      });
    });
  }

  enhanceLocationWithVariants(location) {
    const variants = this.variantMapper.getCanonicalVariants(location.name);
    const allForms = this.variantMapper.getAllFormsForCanonical(location.name);
    
    return {
      ...location,
      variants: variants,
      allForms: allForms,
      variantCount: variants.length,
      searchPatterns: this.buildSearchPatterns(location, allForms)
    };
  }

  buildSearchPatterns(location, forms) {
    const patterns = [];
    const epithets = [
      'fair', 'ancient', 'famous', 'royal', 'noble', 'good', 'sweet', 'great',
      'holy', 'eternal', 'proud', 'ancient'
    ];
    
    forms.forEach(form => {
      patterns.push(form.toLowerCase());
      epithets.forEach(epithet => {
        patterns.push(`${epithet} ${form}`.toLowerCase());
      });
      patterns.push(`the city of ${form}`.toLowerCase());
    });
    
    return [...new Set(patterns)];
  }

  async recognizePlacesInText(text, options = {}) {
    const {
      minConfidence = 0.5,
      includeDemonyms = true,
      resolveVariants = true
    } = options;

    const mentions = [];
    const tokens = tokenizer.tokenize(text.toLowerCase());
    const sentences = text.split(/[.!?]+/);

    for (const [locationKey, location] of this.locationRegistry.entries()) {
      for (const pattern of location.searchPatterns) {
        const patternTokens = tokenizer.tokenize(pattern);
        
        for (let i = 0; i <= tokens.length - patternTokens.length; i++) {
          let match = true;
          for (let j = 0; j < patternTokens.length; j++) {
            if (tokens[i + j] !== patternTokens[j]) {
              match = false;
              break;
            }
          }
          
          if (match) {
            const contextSentence = this.findContextSentence(sentences, pattern, tokens, i);
            const variantInfo = this.variantMapper.lookup(pattern);
            
            const mention = {
              location: {
                id: location.id,
                name: location.name,
                name_cn: location.name_cn,
                lat: location.lat,
                lng: location.lng,
                country: location.country,
                historical_name: location.historical_name
              },
              matchedText: pattern,
              canonicalName: location.name,
              tokenIndex: i,
              context: contextSentence,
              confidence: this.calculateConfidence(pattern, text, variantInfo),
              variantType: variantInfo ? variantInfo.type : 'direct_match',
              variantPeriod: variantInfo ? variantInfo.period : null,
              resolvedFromVariant: resolveVariants && variantInfo ? pattern !== location.name.toLowerCase() : false
            };

            const isDuplicate = mentions.some(m => 
              m.location.name === mention.location.name && 
              Math.abs(m.tokenIndex - mention.tokenIndex) < 3
            );

            if (!isDuplicate && mention.confidence >= minConfidence) {
              mentions.push(mention);
            }
          }
        }
      }
    }

    const sortedMentions = mentions.sort((a, b) => a.tokenIndex - b.tokenIndex);
    const mergedMentions = this.mergeOverlappingMentions(sortedMentions);

    return {
      totalMentions: mergedMentions.length,
      mentions: mergedMentions,
      uniqueLocations: this.aggregateUniqueLocations(mergedMentions),
      locationsByRole: this.classifyLocationsByRole(mergedMentions),
      placeNetwork: this.buildPlaceNetwork(mergedMentions)
    };
  }

  findContextSentence(sentences, alias, tokens, tokenIndex) {
    const charIndex = this.tokenIndexToCharIndex(tokens, tokenIndex);
    
    for (const sentence of sentences) {
      const sentenceLower = sentence.toLowerCase();
      if (sentenceLower.includes(alias.toLowerCase())) {
        return sentence.trim();
      }
    }
    
    return '';
  }

  tokenIndexToCharIndex(tokens, tokenIndex) {
    let charCount = 0;
    for (let i = 0; i < tokenIndex; i++) {
      charCount += tokens[i].length + 1;
    }
    return charCount;
  }

  calculateConfidence(matchedPattern, text, variantInfo) {
    let confidence = 0.5;
    
    if (variantInfo) {
      confidence = variantInfo.confidence;
    }
    
    if (/^[A-Z]/.test(text.match(new RegExp(matchedPattern, 'i'))?.[0] || '')) {
      confidence += 0.1;
    }
    
    if (matchedPattern.length > 10) {
      confidence += 0.1;
    }
    
    return Math.min(confidence, 1.0);
  }

  mergeOverlappingMentions(mentions) {
    const merged = [];
    const used = new Set();
    
    for (let i = 0; i < mentions.length; i++) {
      if (used.has(i)) continue;
      
      const current = mentions[i];
      const overlapping = [current];
      used.add(i);
      
      for (let j = i + 1; j < mentions.length; j++) {
        if (used.has(j)) continue;
        
        const other = mentions[j];
        const distance = Math.abs(other.tokenIndex - current.tokenIndex);
        
        if (distance < 3 && other.location.name === current.location.name) {
          overlapping.push(other);
          used.add(j);
        }
      }
      
      const best = overlapping.reduce((best, curr) => 
        curr.confidence > best.confidence ? curr : best
      );
      
      merged.push(best);
    }
    
    return merged;
  }

  aggregateUniqueLocations(mentions) {
    const locationMap = new Map();
    
    mentions.forEach(mention => {
      const key = mention.location.name;
      if (!locationMap.has(key)) {
        locationMap.set(key, {
          location: mention.location,
          count: 0,
          mentions: [],
          firstMentionIndex: mention.tokenIndex,
          lastMentionIndex: mention.tokenIndex,
          confidenceScores: [],
          variantTypes: new Set()
        });
      }
      
      const entry = locationMap.get(key);
      entry.count++;
      entry.mentions.push({
        context: mention.context,
        matchedText: mention.matchedText,
        confidence: mention.confidence,
        variantType: mention.variantType,
        tokenIndex: mention.tokenIndex
      });
      entry.lastMentionIndex = mention.tokenIndex;
      entry.confidenceScores.push(mention.confidence);
      if (mention.variantType) entry.variantTypes.add(mention.variantType);
    });
    
    return Array.from(locationMap.values())
      .map(entry => ({
        ...entry,
        avgConfidence: entry.confidenceScores.reduce((a, b) => a + b, 0) / entry.confidenceScores.length,
        variantTypes: Array.from(entry.variantTypes),
        spread: entry.lastMentionIndex - entry.firstMentionIndex
      }))
      .sort((a, b) => b.count - a.count);
  }

  classifyLocationsByRole(mentions) {
    const unique = this.aggregateUniqueLocations(mentions);
    const firstHalfMentions = mentions.slice(0, Math.ceil(mentions.length / 2));
    const firstHalfLocations = new Set(firstHalfMentions.map(m => m.location.name));
    
    return {
      primary: unique.slice(0, Math.max(1, Math.floor(unique.length * 0.3)))
        .map(l => ({ ...l, role: this.locationRoles.PRIMARY })),
      secondary: unique.slice(Math.max(1, Math.floor(unique.length * 0.3)), Math.floor(unique.length * 0.7))
        .map(l => ({ ...l, role: this.locationRoles.SECONDARY })),
      mentioned: unique.slice(Math.floor(unique.length * 0.7))
        .map(l => ({ ...l, role: this.locationRoles.MENTIONED })),
      earlyLocations: Array.from(firstHalfLocations)
    };
  }

  buildPlaceNetwork(mentions) {
    const nodes = new Map();
    const edges = new Map();
    
    mentions.forEach((mention, idx) => {
      const locName = mention.location.name;
      
      if (!nodes.has(locName)) {
        nodes.set(locName, {
          id: mention.location.id,
          name: mention.location.name,
          name_cn: mention.location.name_cn,
          lat: mention.location.lat,
          lng: mention.location.lng,
          country: mention.location.country,
          count: 0,
          firstIndex: idx,
          lastIndex: idx
        });
      }
      
      const node = nodes.get(locName);
      node.count++;
      node.lastIndex = idx;
      
      if (idx > 0) {
        const prevMention = mentions[idx - 1];
        const prevName = prevMention.location.name;
        
        if (prevName !== locName) {
          const edgeKey = [prevName, locName].sort().join('|');
          if (!edges.has(edgeKey)) {
            edges.set(edgeKey, {
              from: prevName,
              to: locName,
              weight: 0,
              transitions: []
            });
          }
          const edge = edges.get(edgeKey);
          edge.weight++;
          edge.transitions.push({
            fromIndex: idx - 1,
            toIndex: idx,
            fromContext: prevMention.context,
            toContext: mention.context
          });
        }
      }
    });
    
    return {
      nodes: Array.from(nodes.values()),
      edges: Array.from(edges.values()).sort((a, b) => b.weight - a.weight)
    };
  }

  async analyzePlaySpatialNarrative(playId, scenes) {
    const spatialTimeline = [];
    const locationTrajectory = [];
    let previousLocation = null;
    
    const sortedScenes = this.sortScenesByNarrativeOrder(scenes);
    
    for (let i = 0; i < sortedScenes.length; i++) {
      const scene = sortedScenes[i];
      const textAnalysis = scene.description 
        ? await this.recognizePlacesInText(scene.description, { minConfidence: 0.55 })
        : { mentions: [], uniqueLocations: [] };
      
      let primaryLocation = null;
      if (scene.primaryLocation) {
        primaryLocation = {
          ...scene.primaryLocation,
          role: this.locationRoles.PRIMARY
        };
      } else if (textAnalysis.uniqueLocations.length > 0) {
        primaryLocation = {
          ...textAnalysis.uniqueLocations[0].location,
          role: this.locationRoles.PRIMARY,
          fromTextAnalysis: true
        };
      }
      
      const additionalLocations = textAnalysis.uniqueLocations
        .filter(l => !primaryLocation || l.location.name !== primaryLocation.name)
        .map(l => ({
          ...l.location,
          role: l.count > 3 ? this.locationRoles.SECONDARY : this.locationRoles.MENTIONED,
          mentionCount: l.count
        }));
      
      const locationChange = previousLocation && primaryLocation && 
        previousLocation.name !== primaryLocation.name;
      
      const narrativeType = this.classifyNarrativeType(i, sortedScenes.length, scene);
      
      const timelineEntry = {
        sequence: scene.sequence,
        act: scene.act,
        scene: scene.scene,
        sceneId: scene.id,
        narrativeType: narrativeType,
        description: scene.description,
        primaryLocation: primaryLocation,
        additionalLocations: additionalLocations,
        allMentions: textAnalysis.mentions,
        locationChange: locationChange,
        fromLocation: locationChange ? previousLocation : null,
        toLocation: primaryLocation,
        spatialTransition: locationChange ? {
          from: previousLocation,
          to: primaryLocation,
          distance: previousLocation && primaryLocation 
            ? this.calculateDistance(previousLocation.lat, previousLocation.lng, primaryLocation.lat, primaryLocation.lng)
            : null,
          narrativeSignificance: this.calculateTransitionSignificance(i, sortedScenes.length)
        } : null,
        sceneIndex: i
      };
      
      spatialTimeline.push(timelineEntry);
      
      if (primaryLocation) {
        locationTrajectory.push({
          act: scene.act,
          scene: scene.scene,
          location: primaryLocation,
          timestamp: i
        });
        previousLocation = primaryLocation;
      }
    }
    
    return {
      playId: playId,
      totalScenes: sortedScenes.length,
      spatialTimeline: spatialTimeline,
      locationTrajectory: locationTrajectory,
      uniqueLocations: this.aggregateUniqueLocations(spatialTimeline.flatMap(t => t.allMentions)),
      spatialHeatmap: this.buildSpatialHeatmap(spatialTimeline),
      movementPatterns: this.analyzeMovementPatterns(spatialTimeline),
      narrativeArc: this.buildNarrativeArc(spatialTimeline),
      placeNetwork: this.buildPlaceNetwork(spatialTimeline.flatMap(t => t.allMentions))
    };
  }

  sortScenesByNarrativeOrder(scenes) {
    return [...scenes].sort((a, b) => {
      if (a.sequence !== b.sequence) return a.sequence - b.sequence;
      if (a.act !== b.act) return a.act - b.act;
      return a.scene - b.scene;
    });
  }

  classifyNarrativeType(index, total, scene = null) {
    const position = index / total;
    
    if (scene) {
      const locationName = scene.location_name || '';
      const act = scene.act;
      const sceneNum = scene.scene;
      
      if (locationName === 'Mantua' && act === 5 && sceneNum === 1) {
        return this.narrativeTypes.RISING_ACTION;
      }
      
      if (act === 5 && sceneNum <= 2) {
        if (position < 0.9) {
          return this.narrativeTypes.RISING_ACTION;
        }
      }
    }
    
    if (position < 0.2) return this.narrativeTypes.EXPOSITION;
    if (position < 0.5) return this.narrativeTypes.RISING_ACTION;
    if (position < 0.7) return this.narrativeTypes.CLIMAX;
    if (position < 0.9) return this.narrativeTypes.FALLING_ACTION;
    return this.narrativeTypes.RESOLUTION;
  }

  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  calculateTransitionSignificance(index, total) {
    const position = index / total;
    if (position < 0.2) return 0.6;
    if (position < 0.5) return 0.8;
    if (position < 0.7) return 1.0;
    if (position < 0.9) return 0.7;
    return 0.5;
  }

  buildSpatialHeatmap(timeline) {
    const heatmap = new Map();
    
    timeline.forEach(entry => {
      const locations = entry.primaryLocation 
        ? [entry.primaryLocation, ...entry.additionalLocations]
        : entry.additionalLocations;
      
      locations.forEach(loc => {
        const key = loc.name;
        if (!heatmap.has(key)) {
          heatmap.set(key, {
            ...loc,
            sceneCount: 0,
            mentionCount: 0,
            firstAppearance: Infinity,
            lastAppearance: -1,
            narrativeTypes: new Set()
          });
        }
        
        const entryData = heatmap.get(key);
        entryData.sceneCount++;
        entryData.mentionCount += entry.allMentions
          .filter(m => m.location.name === loc.name).length;
        entryData.firstAppearance = Math.min(entryData.firstAppearance, entry.sceneIndex);
        entryData.lastAppearance = Math.max(entryData.lastAppearance, entry.sceneIndex);
        entryData.narrativeTypes.add(entry.narrativeType);
      });
    });
    
    return Array.from(heatmap.values())
      .map(entry => ({
        ...entry,
        narrativeTypes: Array.from(entry.narrativeTypes),
        spread: entry.lastAppearance - entry.firstAppearance,
        intensity: (entry.sceneCount / timeline.length) * 100
      }))
      .sort((a, b) => b.sceneCount - a.sceneCount);
  }

  analyzeMovementPatterns(timeline) {
    const transitions = timeline.filter(t => t.locationChange);
    const locations = new Set();
    
    timeline.forEach(t => {
      if (t.primaryLocation) locations.add(t.primaryLocation.name);
    });
    
    const frequentLocations = this.buildSpatialHeatmap(timeline)
      .filter(h => h.sceneCount > timeline.length * 0.2)
      .map(h => h.name);
    
    return {
      totalTransitions: transitions.length,
      uniqueLocations: locations.size,
      frequentLocations: frequentLocations,
      transitionsByAct: this.groupTransitionsByAct(transitions),
      circularPatterns: this.detectCircularPatterns(timeline),
      averageTransitionDistance: transitions.reduce((sum, t) => 
        sum + (t.spatialTransition?.distance || 0), 0) / Math.max(1, transitions.length)
    };
  }

  groupTransitionsByAct(transitions) {
    const byAct = new Map();
    transitions.forEach(t => {
      const act = t.act;
      if (!byAct.has(act)) byAct.set(act, []);
      byAct.get(act).push(t);
    });
    return Object.fromEntries(byAct);
  }

  detectCircularPatterns(timeline) {
    const patterns = [];
    const trajectory = timeline
      .filter(t => t.primaryLocation)
      .map(t => t.primaryLocation.name);
    
    for (let i = 0; i < trajectory.length - 4; i++) {
      for (let j = i + 3; j < trajectory.length; j++) {
        if (trajectory[i] === trajectory[j]) {
          const cycle = trajectory.slice(i, j + 1);
          if (cycle.length >= 3) {
            patterns.push({
              startIndex: i,
              endIndex: j,
              location: trajectory[i],
              cycle: cycle,
              length: cycle.length
            });
          }
        }
      }
    }
    
    return patterns;
  }

  buildNarrativeArc(timeline) {
    const arc = {
      exposition: [],
      risingAction: [],
      climax: [],
      fallingAction: [],
      resolution: []
    };
    
    timeline.forEach(entry => {
      const key = entry.narrativeType;
      if (arc[key]) {
        arc[key].push({
          act: entry.act,
          scene: entry.scene,
          primaryLocation: entry.primaryLocation,
          intensity: this.calculateSceneIntensity(entry)
        });
      }
    });
    
    return {
      phases: arc,
      keyMoments: this.identifyKeyMoments(timeline),
      spatialPivotPoints: this.identifySpatialPivotPoints(timeline)
    };
  }

  calculateSceneIntensity(entry) {
    const mentions = entry.allMentions.length;
    const locations = (entry.primaryLocation ? 1 : 0) + entry.additionalLocations.length;
    const hasTransition = entry.locationChange ? 1 : 0;
    
    return Math.min(1, (mentions * 0.1 + locations * 0.2 + hasTransition * 0.3));
  }

  identifyKeyMoments(timeline) {
    return timeline
      .map((entry, idx) => ({
        ...entry,
        intensity: this.calculateSceneIntensity(entry)
      }))
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 5);
  }

  identifySpatialPivotPoints(timeline) {
    const pivotPoints = [];
    
    for (let i = 1; i < timeline.length - 1; i++) {
      const prev = timeline[i - 1];
      const curr = timeline[i];
      const next = timeline[i + 1];
      
      if (prev.primaryLocation && curr.primaryLocation && next.primaryLocation &&
          prev.primaryLocation.name !== curr.primaryLocation.name &&
          curr.primaryLocation.name !== next.primaryLocation.name &&
          prev.primaryLocation.name === next.primaryLocation.name) {
        pivotPoints.push({
          index: i,
          act: curr.act,
          scene: curr.scene,
          temporaryLocation: curr.primaryLocation,
          surroundingLocation: prev.primaryLocation,
          significance: this.calculateTransitionSignificance(i, timeline.length)
        });
      }
    }
    
    return pivotPoints;
  }

  getStats() {
    return {
      locationRegistrySize: this.locationRegistry.size,
      variantMapper: this.variantMapper.getStats(),
      locationRoles: this.locationRoles,
      narrativeTypes: this.narrativeTypes,
      initialized: this.initialized
    };
  }

  getLocationByName(name) {
    return this.locationRegistry.get(name.toLowerCase()) || null;
  }

  searchLocations(query) {
    const results = [];
    const queryLower = query.toLowerCase();
    
    for (const [key, location] of this.locationRegistry.entries()) {
      if (key.includes(queryLower) ||
          location.name.toLowerCase().includes(queryLower) ||
          location.name_cn.includes(query) ||
          (location.historical_name && location.historical_name.toLowerCase().includes(queryLower)) ||
          (location.country && location.country.toLowerCase().includes(queryLower))) {
        results.push(location);
      }
    }
    
    return results;
  }
}

const literaryGIS = new LiteraryGIS();

module.exports = literaryGIS;
module.exports.LiteraryGIS = LiteraryGIS;
