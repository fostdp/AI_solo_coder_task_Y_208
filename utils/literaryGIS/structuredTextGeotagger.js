const literaryGIS = require('./literaryGISCore');

class StructuredTextGeotagger {
  constructor() {
    this.gis = literaryGIS;
    this.textStructures = new Map();
  }

  async initialize() {
    await this.gis.initialize();
  }

  async geotagPlayText(playId, textData, options = {}) {
    const {
      act,
      scene,
      lineNumber,
      speaker,
      text,
      includeVariantInfo = true,
      includeNetwork = false,
      minConfidence = 0.55
    } = textData;

    const analysis = await this.gis.recognizePlacesInText(text, {
      minConfidence: minConfidence,
      resolveVariants: true
    });

    const mentionedLocations = analysis.uniqueLocations.map(l => ({
      ...l.location,
      mentionCount: l.count,
      avgConfidence: l.avgConfidence,
      variantTypes: l.variantTypes,
      firstMention: l.firstMentionIndex,
      lastMention: l.lastMentionIndex,
      mentions: includeVariantInfo ? l.mentions : undefined
    }));

    const mentionedLocationNames = mentionedLocations.map(l => l.name);
    const mentionedLocationNamesCn = mentionedLocations.map(l => l.name_cn);

    const structureKey = `${playId}-${act}-${scene}-${lineNumber}`;
    const structuredEntry = {
      id: structureKey,
      playId: playId,
      act: act,
      scene: scene,
      lineNumber: lineNumber,
      speaker: speaker,
      text: text,
      textLength: text.length,
      wordCount: text.split(/\s+/).length,
      mentionedLocations: mentionedLocationNames,
      mentionedLocationsCn: mentionedLocationNamesCn,
      geotagging: {
        totalMentions: analysis.totalMentions,
        uniqueLocations: mentionedLocations,
        primaryLocation: analysis.uniqueLocations[0]?.location || null,
        locationDensity: analysis.totalMentions / Math.max(1, text.split(/\s+/).length),
        mentionsByRole: analysis.locationsByRole,
        placeNetwork: includeNetwork ? analysis.placeNetwork : null
      },
      variantAnalysis: includeVariantInfo ? this.analyzeVariantUsage(analysis) : null,
      spatialSignificance: this.calculateSpatialSignificance(analysis),
      timestamp: new Date().toISOString()
    };

    this.textStructures.set(structureKey, structuredEntry);
    return structuredEntry;
  }

  analyzeVariantUsage(analysis) {
    const variantStats = {
      totalVariantsUsed: 0,
      byType: {},
      byPeriod: {},
      examples: []
    };

    analysis.mentions.forEach(mention => {
      if (mention.resolvedFromVariant) {
        variantStats.totalVariantsUsed++;
        
        const type = mention.variantType || 'unknown';
        variantStats.byType[type] = (variantStats.byType[type] || 0) + 1;
        
        const period = mention.variantPeriod || 'unknown';
        variantStats.byPeriod[period] = (variantStats.byPeriod[period] || 0) + 1;
        
        if (variantStats.examples.length < 5) {
          variantStats.examples.push({
            matchedText: mention.matchedText,
            canonicalName: mention.canonicalName,
            type: mention.variantType,
            period: mention.variantPeriod,
            context: mention.context.substring(0, 50) + '...'
          });
        }
      }
    });

    return variantStats;
  }

  calculateSpatialSignificance(analysis) {
    const totalWords = 100;
    const mentionDensity = analysis.totalMentions / totalWords;
    const uniqueLocationCount = analysis.uniqueLocations.length;
    
    let significance = 0;
    
    if (uniqueLocationCount >= 3) significance += 0.3;
    else if (uniqueLocationCount >= 2) significance += 0.2;
    else if (uniqueLocationCount >= 1) significance += 0.1;
    
    if (mentionDensity > 0.1) significance += 0.3;
    else if (mentionDensity > 0.05) significance += 0.2;
    else if (mentionDensity > 0.02) significance += 0.1;
    
    if (analysis.totalMentions >= 5) significance += 0.2;
    else if (analysis.totalMentions >= 3) significance += 0.1;
    
    const hasVariant = analysis.mentions.some(m => m.resolvedFromVariant);
    if (hasVariant) significance += 0.2;
    
    return Math.min(1, significance);
  }

  async batchGeotag(playId, textEntries, options = {}) {
    const results = [];
    
    for (const entry of textEntries) {
      try {
        const result = await this.geotagPlayText(playId, entry, options);
        results.push(result);
      } catch (error) {
        console.error(`地理标注失败 (${entry.act}.${entry.scene}.${entry.lineNumber}):`, error.message);
        results.push({
          error: error.message,
          ...entry
        });
      }
    }
    
    return {
      total: textEntries.length,
      successful: results.filter(r => !r.error).length,
      failed: results.filter(r => r.error).length,
      results: results,
      aggregateStats: this.aggregateBatchStats(results)
    };
  }

  aggregateBatchStats(results) {
    const successful = results.filter(r => !r.error);
    
    const stats = {
      totalMentions: 0,
      uniqueLocations: new Set(),
      spatialSignificanceAvg: 0,
      variantUsageCount: 0,
      byAct: {},
      bySpeaker: {}
    };
    
    successful.forEach(r => {
      stats.totalMentions += r.geotagging.totalMentions;
      r.mentionedLocations.forEach(l => stats.uniqueLocations.add(l));
      stats.spatialSignificanceAvg += r.spatialSignificance;
      if (r.variantAnalysis) stats.variantUsageCount += r.variantAnalysis.totalVariantsUsed;
      
      const actKey = `act_${r.act}`;
      stats.byAct[actKey] = stats.byAct[actKey] || { mentions: 0, locations: new Set() };
      stats.byAct[actKey].mentions += r.geotagging.totalMentions;
      r.mentionedLocations.forEach(l => stats.byAct[actKey].locations.add(l));
      
      const speakerKey = r.speaker || 'unknown';
      stats.bySpeaker[speakerKey] = stats.bySpeaker[speakerKey] || { mentions: 0, locations: new Set() };
      stats.bySpeaker[speakerKey].mentions += r.geotagging.totalMentions;
      r.mentionedLocations.forEach(l => stats.bySpeaker[speakerKey].locations.add(l));
    });
    
    stats.spatialSignificanceAvg = successful.length > 0 
      ? stats.spatialSignificanceAvg / successful.length 
      : 0;
    
    stats.uniqueLocations = Array.from(stats.uniqueLocations);
    Object.keys(stats.byAct).forEach(key => {
      stats.byAct[key].locations = Array.from(stats.byAct[key].locations);
    });
    Object.keys(stats.bySpeaker).forEach(key => {
      stats.bySpeaker[key].locations = Array.from(stats.bySpeaker[key].locations);
    });
    
    return stats;
  }

  searchGeotaggedTexts(query, options = {}) {
    const {
      playId = null,
      minMentions = 0,
      locations = null,
      speakers = null,
      acts = null,
      scenes = null,
      minSpatialSignificance = 0
    } = options;

    const results = [];
    
    for (const [key, entry] of this.textStructures.entries()) {
      if (playId && entry.playId !== playId) continue;
      if (minMentions && entry.geotagging.totalMentions < minMentions) continue;
      if (minSpatialSignificance && entry.spatialSignificance < minSpatialSignificance) continue;
      if (speakers && !speakers.includes(entry.speaker)) continue;
      if (acts && !acts.includes(entry.act)) continue;
      if (scenes && !scenes.includes(entry.scene)) continue;
      
      if (locations) {
        const hasLocation = locations.some(loc => 
          entry.mentionedLocations.some(l => 
            l.toLowerCase().includes(loc.toLowerCase())
          )
        );
        if (!hasLocation) continue;
      }
      
      if (query) {
        const queryLower = query.toLowerCase();
        if (!entry.text.toLowerCase().includes(queryLower) &&
            !entry.mentionedLocations.some(l => l.toLowerCase().includes(queryLower)) &&
            !entry.mentionedLocationsCn.some(l => l.includes(query))) {
          continue;
        }
      }
      
      results.push(entry);
    }
    
    return results.sort((a, b) => b.spatialSignificance - a.spatialSignificance);
  }

  getStructuredText(playId, act = null, scene = null) {
    let results = Array.from(this.textStructures.values())
      .filter(e => e.playId === playId);
    
    if (act !== null) {
      results = results.filter(e => e.act === act);
    }
    
    if (scene !== null) {
      results = results.filter(e => e.scene === scene);
    }
    
    return results.sort((a, b) => {
      if (a.act !== b.act) return a.act - b.act;
      if (a.scene !== b.scene) return a.scene - b.scene;
      return a.lineNumber - b.lineNumber;
    });
  }

  getFullTextStructure(playId) {
    const texts = this.getStructuredText(playId);
    const structure = {
      playId: playId,
      totalLines: texts.length,
      byAct: {},
      allMentions: [],
      locationFrequency: {},
      speakerAnalysis: {}
    };
    
    texts.forEach(t => {
      const actKey = `act_${t.act}`;
      if (!structure.byAct[actKey]) {
        structure.byAct[actKey] = {
          act: t.act,
          scenes: {},
          totalLines: 0,
          totalMentions: 0,
          locations: new Set()
        };
      }
      
      const sceneKey = `scene_${t.scene}`;
      if (!structure.byAct[actKey].scenes[sceneKey]) {
        structure.byAct[actKey].scenes[sceneKey] = {
          scene: t.scene,
          lines: [],
          totalMentions: 0,
          locations: new Set()
        };
      }
      
      structure.byAct[actKey].totalLines++;
      structure.byAct[actKey].totalMentions += t.geotagging.totalMentions;
      t.mentionedLocations.forEach(l => structure.byAct[actKey].locations.add(l));
      
      structure.byAct[actKey].scenes[sceneKey].lines.push(t);
      structure.byAct[actKey].scenes[sceneKey].totalMentions += t.geotagging.totalMentions;
      t.mentionedLocations.forEach(l => structure.byAct[actKey].scenes[sceneKey].locations.add(l));
      
      structure.allMentions.push(...t.geotagging.uniqueLocations.map(l => ({
        ...l,
        act: t.act,
        scene: t.scene,
        lineNumber: t.lineNumber,
        speaker: t.speaker
      })));
      
      t.mentionedLocations.forEach(l => {
        structure.locationFrequency[l] = (structure.locationFrequency[l] || 0) + 1;
      });
      
      const speaker = t.speaker || 'unknown';
      if (!structure.speakerAnalysis[speaker]) {
        structure.speakerAnalysis[speaker] = {
          lines: 0,
          mentions: 0,
          locations: new Set()
        };
      }
      structure.speakerAnalysis[speaker].lines++;
      structure.speakerAnalysis[speaker].mentions += t.geotagging.totalMentions;
      t.mentionedLocations.forEach(l => structure.speakerAnalysis[speaker].locations.add(l));
    });
    
    Object.keys(structure.byAct).forEach(actKey => {
      structure.byAct[actKey].locations = Array.from(structure.byAct[actKey].locations);
      Object.keys(structure.byAct[actKey].scenes).forEach(sceneKey => {
        structure.byAct[actKey].scenes[sceneKey].locations = 
          Array.from(structure.byAct[actKey].scenes[sceneKey].locations);
      });
    });
    
    Object.keys(structure.speakerAnalysis).forEach(speaker => {
      structure.speakerAnalysis[speaker].locations = 
        Array.from(structure.speakerAnalysis[speaker].locations);
    });
    
    structure.locationFrequency = Object.entries(structure.locationFrequency)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
    
    return structure;
  }

  getStats() {
    return {
      totalStructuredEntries: this.textStructures.size,
      byPlay: this.aggregateByPlay(),
      gisStats: this.gis.getStats()
    };
  }

  aggregateByPlay() {
    const byPlay = new Map();
    
    for (const entry of this.textStructures.values()) {
      const playId = entry.playId;
      if (!byPlay.has(playId)) {
        byPlay.set(playId, {
          playId,
          totalLines: 0,
          totalMentions: 0,
          uniqueLocations: new Set(),
          avgSpatialSignificance: 0,
          entries: 0
        });
      }
      
      const stats = byPlay.get(playId);
      stats.totalLines++;
      stats.totalMentions += entry.geotagging.totalMentions;
      entry.mentionedLocations.forEach(l => stats.uniqueLocations.add(l));
      stats.avgSpatialSignificance += entry.spatialSignificance;
      stats.entries++;
    }
    
    const result = [];
    for (const [playId, stats] of byPlay.entries()) {
      result.push({
        ...stats,
        uniqueLocations: Array.from(stats.uniqueLocations),
        avgSpatialSignificance: stats.avgSpatialSignificance / stats.entries
      });
    }
    
    return result;
  }

  exportToJSON(playId = null) {
    const data = playId 
      ? this.getFullTextStructure(playId)
      : {
          allStructures: Array.from(this.textStructures.values()),
          stats: this.getStats()
        };
    
    return JSON.stringify(data, (key, value) => {
      if (value instanceof Set) return Array.from(value);
      return value;
    }, 2);
  }

  clearCache() {
    this.textStructures.clear();
  }
}

const geotagger = new StructuredTextGeotagger();

module.exports = geotagger;
module.exports.StructuredTextGeotagger = StructuredTextGeotagger;
