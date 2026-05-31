const placeVariantMapper = require('./placeVariantMapper');
const literaryGIS = require('./literaryGISCore');
const geotagger = require('./structuredTextGeotagger');
const spatialTimeline = require('./spatialNarrativeTimeline');

class LiteraryGISFramework {
  constructor() {
    this.variantMapper = placeVariantMapper;
    this.core = literaryGIS;
    this.geotagger = geotagger;
    this.spatialTimeline = spatialTimeline;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    
    await this.core.initialize();
    await this.geotagger.initialize();
    await this.spatialTimeline.initialize();
    
    this.initialized = true;
    console.log('文学GIS框架 v2.0 初始化完成');
    console.log(`- 规范地名: ${this.variantMapper.getStats().totalCanonicalNames}`);
    console.log(`- 地名变体: ${this.variantMapper.getStats().totalVariants}`);
    console.log(`- 地点库: ${this.core.locationRegistry.size}`);
  }

  async analyzeText(text, options = {}) {
    return await this.core.recognizePlacesInText(text, options);
  }

  async geotagText(playId, textData, options = {}) {
    return await this.geotagger.geotagPlayText(playId, textData, options);
  }

  async batchGeotag(playId, textEntries, options = {}) {
    return await this.geotagger.batchGeotag(playId, textEntries, options);
  }

  async buildSpatialNarrative(playId, scenes, textData = [], options = {}) {
    return await this.spatialTimeline.buildSpatialNarrative(playId, scenes, textData, options);
  }

  lookupVariant(variantForm) {
    return this.variantMapper.lookup(variantForm);
  }

  getCanonicalVariants(canonicalName) {
    return this.variantMapper.getCanonicalVariants(canonicalName);
  }

  getLocationByName(name) {
    return this.core.getLocationByName(name);
  }

  searchLocations(query) {
    return this.core.searchLocations(query);
  }

  searchGeotaggedTexts(query, options = {}) {
    return this.geotagger.searchGeotaggedTexts(query, options);
  }

  getStructuredText(playId, act = null, scene = null) {
    return this.geotagger.getStructuredText(playId, act, scene);
  }

  getFullTextStructure(playId) {
    return this.geotagger.getFullTextStructure(playId);
  }

  getStats() {
    return {
      initialized: this.initialized,
      version: '2.0.0',
      modules: {
        variantMapper: this.variantMapper.getStats(),
        core: this.core.getStats(),
        geotagger: this.geotagger.getStats(),
        spatialTimeline: this.spatialTimeline.getStats()
      }
    };
  }

  exportVariantLibrary() {
    return this.variantMapper.exportVariantLibrary();
  }

  exportStructuredData(playId) {
    return this.geotagger.exportToJSON(playId);
  }

  clearAllCaches() {
    this.spatialTimeline.clearCache();
    this.geotagger.clearCache();
    console.log('所有缓存已清除');
  }
}

const framework = new LiteraryGISFramework();

module.exports = framework;
module.exports.LiteraryGISFramework = LiteraryGISFramework;
module.exports.placeVariantMapper = placeVariantMapper;
module.exports.literaryGIS = literaryGIS;
module.exports.geotagger = geotagger;
module.exports.spatialTimeline = spatialTimeline;
