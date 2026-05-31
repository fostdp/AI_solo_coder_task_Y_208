const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const db = require('./database/db');
const nlpExtractor = require('./utils/nlpExtractor');
const literaryGIS = require('./utils/literaryGIS');

const app = express();
const PORT = process.env.PORT || 8088;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '莎士比亚地理可视化API运行中' });
});

app.get('/api/plays', async (req, res) => {
  try {
    const plays = await db.getAllPlays();
    res.json({
      success: true,
      count: plays.length,
      data: plays
    });
  } catch (error) {
    console.error('获取戏剧列表失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/plays/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const play = await db.getPlayById(id);
    
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    
    const [scenes, mentions, text] = await Promise.all([
      db.getScenesByPlayId(id),
      db.getPlaceMentionsByPlayId(id),
      db.getPlayText(id)
    ]);
    
    res.json({
      success: true,
      data: {
        play,
        scenes,
        mentions,
        text
      }
    });
  } catch (error) {
    console.error('获取戏剧详情失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/plays/:id/analysis', async (req, res) => {
  try {
    const { id } = req.params;
    const play = await db.getPlayById(id);
    
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    
    const analysis = await nlpExtractor.analyzePlayScenes(id);
    
    res.json({
      success: true,
      data: {
        play,
        ...analysis
      }
    });
  } catch (error) {
    console.error('分析戏剧失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/plays/:id/timeline', async (req, res) => {
  try {
    const { id } = req.params;
    const play = await db.getPlayById(id);
    
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    
    const analysis = await nlpExtractor.analyzePlayScenes(id);
    
    const timelineWithRoutes = analysis.locationTimeline.map((item, index) => {
      const nextItem = analysis.locationTimeline[index + 1];
      return {
        ...item,
        routeToNext: nextItem ? {
          from: item.location,
          to: nextItem.location,
          distance: item.location && nextItem.location ? 
            calculateDistance(
              item.location.lat, item.location.lng,
              nextItem.location.lat, nextItem.location.lng
            ) : null
        } : null
      };
    });
    
    const locationHeatmap = {};
    analysis.scenes.forEach(scene => {
      if (scene.primaryLocation) {
        const key = scene.primaryLocation.name;
        if (!locationHeatmap[key]) {
          locationHeatmap[key] = {
            ...scene.primaryLocation,
            sceneCount: 0,
            intensity: 0
          };
        }
        locationHeatmap[key].sceneCount++;
        locationHeatmap[key].intensity = 
          (locationHeatmap[key].sceneCount / analysis.totalScenes) * 100;
      }
    });
    
    res.json({
      success: true,
      data: {
        play,
        totalScenes: analysis.totalScenes,
        timeline: timelineWithRoutes,
        locationHeatmap: Object.values(locationHeatmap),
        allLocations: analysis.locationStats,
        scenes: analysis.scenes
      }
    });
  } catch (error) {
    console.error('获取时间线失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

app.get('/api/locations', async (req, res) => {
  try {
    const locations = await db.getAllLocations();
    res.json({
      success: true,
      count: locations.length,
      data: locations
    });
  } catch (error) {
    console.error('获取位置列表失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const location = await db.getLocationById(id);
    
    if (!location) {
      return res.status(404).json({ success: false, error: '未找到该位置' });
    }
    
    const plays = await db.getPlaysByLocation(id);
    
    res.json({
      success: true,
      data: {
        location,
        plays
      }
    });
  } catch (error) {
    console.error('获取位置详情失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/map/data', async (req, res) => {
  try {
    const mapData = await db.getMapData();
    res.json({
      success: true,
      data: mapData
    });
  } catch (error) {
    console.error('获取地图数据失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/search/places', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ success: false, error: '请提供搜索关键词' });
    }
    
    const results = await db.searchPlaces(q);
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('搜索位置失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/extract/places', async (req, res) => {
  try {
    const { text, playId } = req.body;
    
    if (!text) {
      return res.status(400).json({ success: false, error: '请提供要分析的文本' });
    }
    
    const result = nlpExtractor.extractFromPlayText(playId || null, text);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('提取地名失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const stats = await db.getLocationStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/search/text', async (req, res) => {
  try {
    const { q, playId } = req.query;
    if (!q) {
      return res.status(400).json({ success: false, error: '请提供搜索关键词' });
    }
    
    const results = await db.searchPlayText(q, playId ? parseInt(playId) : null);
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('搜索文本失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/plays/:id/text', async (req, res) => {
  try {
    const { id } = req.params;
    const { act, scene } = req.query;
    
    const text = await db.getTextWithPlaceMentions(
      parseInt(id),
      act ? parseInt(act) : null,
      scene ? parseInt(scene) : null
    );
    
    res.json({
      success: true,
      count: text.length,
      data: text
    });
  } catch (error) {
    console.error('获取戏剧文本失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/plays/:id/fulltext', async (req, res) => {
  try {
    const { id } = req.params;
    const structuredText = await db.getFullTextByPlay(parseInt(id));
    
    res.json({
      success: true,
      data: structuredText
    });
  } catch (error) {
    console.error('获取完整戏剧文本失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/stats', async (req, res) => {
  try {
    const stats = await db.getGISStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取GIS统计数据失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/plays/:id/spatial-narrative', async (req, res) => {
  try {
    const { id } = req.params;
    const { forceRebuild } = req.query;
    
    const play = await db.getPlayById(id);
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    
    const spatialNarrative = await db.analyzePlayWithLiteraryGIS(parseInt(id), {
      forceRebuild: forceRebuild === 'true'
    });
    
    res.json({
      success: true,
      data: spatialNarrative
    });
  } catch (error) {
    console.error('获取空间叙事分析失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/plays/:id/geotag', async (req, res) => {
  try {
    const { id } = req.params;
    
    const play = await db.getPlayById(id);
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    
    const geotagResult = await db.geotagPlayTexts(parseInt(id), {
      includeVariantInfo: true,
      includeNetwork: true
    });
    
    res.json({
      success: true,
      data: geotagResult
    });
  } catch (error) {
    console.error('地理标注失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/plays/:id/visualization', async (req, res) => {
  try {
    const { id } = req.params;
    
    const play = await db.getPlayById(id);
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    
    const spatialNarrative = await db.getSpatialNarrativeTimeline(parseInt(id));
    
    const visualizationData = {
      playId: play.id,
      title: play.title,
      titleCn: play.title_cn,
      locations: spatialNarrative.spatialLayers.sceneLocations.map(l => ({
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
      paths: spatialNarrative.spatialLayers.movementPaths.map(p => ({
        from: { name: p.from.name, lat: p.from.lat, lng: p.from.lng },
        to: { name: p.to.name, lat: p.to.lat, lng: p.to.lng },
        significance: p.significance,
        distance: p.distance
      })),
      timeline: spatialNarrative.enhancedTimeline.map(t => ({
        sequence: t.sequence,
        act: t.act,
        scene: t.scene,
        location: t.primaryLocation,
        narrativeType: t.narrativeType,
        description: t.description
      })),
      heatmap: spatialNarrative.spatialLayers.sceneLocations.map(l => ({
        name: l.name,
        name_cn: l.name_cn,
        count: l.sceneCount,
        intensity: l.intensity
      })),
      narrativeArc: spatialNarrative.narrativeArc,
      annotations: spatialNarrative.narrativeAnnotations,
      variantAnalysis: spatialNarrative.variantAnalysis
    };
    
    res.json({
      success: true,
      data: visualizationData
    });
  } catch (error) {
    console.error('获取可视化数据失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/gis/extract/places', async (req, res) => {
  try {
    const { text, minConfidence, includeNetwork } = req.body;
    
    if (!text) {
      return res.status(400).json({ success: false, error: '请提供要分析的文本' });
    }
    
    const result = await db.extractPlacesWithGIS(text, {
      minConfidence: minConfidence || 0.5,
      includeNetwork: includeNetwork || false
    });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('GIS地名提取失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/variants/lookup', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ success: false, error: '请提供要查询的地名变体' });
    }
    
    const result = await db.lookupPlaceVariant(q);
    
    res.json({
      success: true,
      data: result,
      found: !!result
    });
  } catch (error) {
    console.error('查询地名变体失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/variants/library', async (req, res) => {
  try {
    const library = await db.exportVariantLibrary();
    
    res.json({
      success: true,
      count: library.canonicalNames.length,
      data: library
    });
  } catch (error) {
    console.error('导出地名变体库失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/variants/:canonicalName', async (req, res) => {
  try {
    const { canonicalName } = req.params;
    
    const variants = await db.getPlaceVariants(canonicalName);
    
    res.json({
      success: true,
      count: variants.length,
      data: variants
    });
  } catch (error) {
    console.error('获取地名变体失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/locations/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ success: false, error: '请提供搜索关键词' });
    }
    
    const results = await db.searchLocationsInGIS(q);
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    console.error('搜索地点失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/clear-cache', async (req, res) => {
  try {
    literaryGIS.clearAllCaches();
    res.json({
      success: true,
      message: '所有GIS缓存已清除'
    });
  } catch (error) {
    console.error('清除缓存失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/place-index', async (req, res) => {
  try {
    const index = await db.getPlaceIndex();
    res.json({
      success: true,
      count: index.length,
      data: index
    });
  } catch (error) {
    console.error('获取地名索引失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/plays/:id/characters', async (req, res) => {
  try {
    const { id } = req.params;
    const play = await db.getPlayById(id);
    if (!play) {
      return res.status(404).json({ success: false, error: '未找到该戏剧' });
    }
    const characters = await db.getCharacterLocations(parseInt(id));
    res.json({
      success: true,
      data: { play, characters }
    });
  } catch (error) {
    console.error('获取角色地点关联失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/gis/compare', async (req, res) => {
  try {
    const { playIds } = req.body;
    if (!playIds || !Array.isArray(playIds) || playIds.length < 2) {
      return res.status(400).json({ success: false, error: '请提供至少两个戏剧ID进行比较' });
    }
    const comparison = await db.comparePlaysSpatial(playIds);
    res.json({
      success: true,
      data: comparison
    });
  } catch (error) {
    console.error('戏剧对比分析失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/locations/:name/timeline', async (req, res) => {
  try {
    const { name } = req.params;
    const timeline = await db.getLocationTimeline(name);
    res.json({
      success: true,
      count: timeline.length,
      data: timeline
    });
  } catch (error) {
    console.error('获取地点时间线失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/gis/genre-stats', async (req, res) => {
  try {
    const stats = await db.getGenreSpatialStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取类型空间统计失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.json({ message: '莎士比亚戏剧地理信息可视化 API' });
  }
});

app.use((err, req, res, next) => {
  console.error('服务器错误:', err.stack);
  res.status(500).json({ success: false, error: '服务器内部错误' });
});

async function startServer() {
  try {
    await db.connect();
    await nlpExtractor.loadLocationData();
    await literaryGIS.initialize();
    
    const gisStats = literaryGIS.getStats();
    
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   莎士比亚戏剧地理信息可视化服务已启动                       ║
║                                                            ║
║   服务器地址: http://localhost:${PORT}                        ║
║   API文档:   http://localhost:${PORT}/api/health             ║
║                                                            ║
║   ─────────────────────────────────────────────────────   ║
║   文学GIS框架 v${gisStats.version} 已就绪                     ║
║   • 规范地名: ${String(gisStats.modules.variantMapper.totalCanonicalNames).padEnd(6)} 个         ║
║   • 地名变体: ${String(gisStats.modules.variantMapper.totalVariants).padEnd(6)} 个         ║
║   • 地点库:   ${String(gisStats.modules.core.locationRegistrySize).padEnd(6)} 个         ║
║   • GIS API:  /api/gis/*                                   ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.log('\n正在关闭服务器...');
  await db.close();
  process.exit(0);
});

startServer();
