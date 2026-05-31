const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const literaryGIS = require('../utils/literaryGIS');

const dbPath = path.join(__dirname, 'shakespeare.db');

class Database {
  constructor() {
    this.db = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('已连接到SQLite数据库');
          resolve();
        }
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) reject(err);
          else {
            console.log('数据库连接已关闭');
            resolve();
          }
        });
      }
    });
  }

  getAllPlays() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT p.*, 
               COUNT(DISTINCT s.id) as scene_count,
               COUNT(DISTINCT pm.location_id) as location_count
        FROM plays p
        LEFT JOIN scenes s ON p.id = s.play_id
        LEFT JOIN place_mentions pm ON p.id = pm.play_id
        GROUP BY p.id
        ORDER BY p.year
      `;
      this.db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getPlayById(playId) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM plays WHERE id = ?';
      this.db.get(sql, [playId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  getAllLocations() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT l.*, 
               COUNT(DISTINCT pm.play_id) as play_count,
               COUNT(DISTINCT pm.id) as mention_count
        FROM locations l
        LEFT JOIN place_mentions pm ON l.id = pm.location_id
        GROUP BY l.id
        ORDER BY mention_count DESC
      `;
      this.db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getLocationById(locationId) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM locations WHERE id = ?';
      this.db.get(sql, [locationId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  getScenesByPlayId(playId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT s.*, l.name as location_name, l.name_cn as location_name_cn,
               l.lat, l.lng, l.country
        FROM scenes s
        LEFT JOIN locations l ON s.location_id = l.id
        WHERE s.play_id = ?
        ORDER BY s.sequence
      `;
      this.db.all(sql, [playId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getPlaceMentionsByPlayId(playId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT pm.*, l.name as location_name, l.name_cn as location_name_cn,
               l.lat, l.lng, l.country,
               s.description as scene_description
        FROM place_mentions pm
        JOIN locations l ON pm.location_id = l.id
        LEFT JOIN scenes s ON pm.scene_id = s.id
        WHERE pm.play_id = ?
        ORDER BY pm.act, pm.scene, pm.line_number
      `;
      this.db.all(sql, [playId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getPlayText(playId, act = null, scene = null) {
    return new Promise((resolve, reject) => {
      let sql = 'SELECT * FROM play_text WHERE play_id = ?';
      let params = [playId];
      
      if (act !== null) {
        sql += ' AND act = ?';
        params.push(act);
        if (scene !== null) {
          sql += ' AND scene = ?';
          params.push(scene);
        }
      }
      
      sql += ' ORDER BY act, scene, line_number';
      
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  searchPlaces(query) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT l.*, 
               COUNT(DISTINCT pm.play_id) as play_count
        FROM locations l
        LEFT JOIN place_mentions pm ON l.id = pm.location_id
        WHERE l.name LIKE ? OR l.name_cn LIKE ? OR l.historical_name LIKE ?
        GROUP BY l.id
        ORDER BY play_count DESC
        LIMIT 20
      `;
      const searchTerm = `%${query}%`;
      this.db.all(sql, [searchTerm, searchTerm, searchTerm], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getPlaysByLocation(locationId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT DISTINCT p.*,
               COUNT(pm.id) as mention_count
        FROM plays p
        JOIN place_mentions pm ON p.id = pm.play_id
        WHERE pm.location_id = ?
        GROUP BY p.id
        ORDER BY mention_count DESC
      `;
      this.db.all(sql, [locationId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getLocationStats() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          COUNT(*) as total_locations,
          (SELECT COUNT(*) FROM plays) as total_plays,
          (SELECT COUNT(*) FROM scenes) as total_scenes,
          (SELECT COUNT(*) FROM place_mentions) as total_mentions
        FROM locations
      `;
      this.db.get(sql, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  async getMapData() {
    const [locations, stats] = await Promise.all([
      this.getAllLocations(),
      this.getLocationStats()
    ]);
    
    const maxMentions = Math.max(...locations.map(l => l.mention_count || 0), 1);
    
    return {
      stats,
      locations: locations.map(l => ({
        ...l,
        normalizedCount: (l.mention_count || 0) / maxMentions
      }))
    };
  }

  searchPlayText(query, playId = null) {
    return new Promise((resolve, reject) => {
      let sql = `
        SELECT pt.*, p.title as play_title, p.title_cn as play_title_cn,
               l.name as location_name, l.name_cn as location_name_cn,
               l.lat, l.lng, l.country
        FROM play_text pt
        JOIN plays p ON pt.play_id = p.id
        LEFT JOIN locations l ON (
          LOWER(pt.text) LIKE '%' || LOWER(l.name) || '%' OR
          LOWER(pt.text) LIKE '%' || LOWER(l.historical_name) || '%'
        )
        WHERE LOWER(pt.text) LIKE LOWER(?)
      `;
      let params = [`%${query}%`];
      
      if (playId !== null) {
        sql += ' AND pt.play_id = ?';
        params.push(playId);
      }
      
      sql += ' ORDER BY pt.play_id, pt.act, pt.scene, pt.line_number LIMIT 100';
      
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else {
          const results = rows.map(row => ({
            playId: row.play_id,
            playTitle: row.play_title,
            playTitleCn: row.play_title_cn,
            act: row.act,
            scene: row.scene,
            lineNumber: row.line_number,
            speaker: row.speaker,
            text: row.text,
            matchedLocation: row.location_name ? {
              name: row.location_name,
              name_cn: row.location_name_cn,
              lat: row.lat,
              lng: row.lng,
              country: row.country
            } : null
          }));
          
          const grouped = {};
          results.forEach(r => {
            const key = `${r.playId}-${r.act}-${r.scene}`;
            if (!grouped[key]) {
              grouped[key] = {
                playId: r.playId,
                playTitle: r.playTitle,
                playTitleCn: r.playTitleCn,
                act: r.act,
                scene: r.scene,
                lines: [],
                locations: new Set()
              };
            }
            grouped[key].lines.push({
              lineNumber: r.lineNumber,
              speaker: r.speaker,
              text: r.text,
              matchedLocation: r.matchedLocation
            });
            if (r.matchedLocation) {
              grouped[key].locations.add(JSON.stringify(r.matchedLocation));
            }
          });
          
          const finalResults = Object.values(grouped).map(g => ({
            ...g,
            locations: Array.from(g.locations).map(l => JSON.parse(l)),
            lineCount: g.lines.length
          }));
          
          resolve(finalResults);
        }
      });
    });
  }

  getTextWithPlaceMentions(playId, act = null, scene = null) {
    return new Promise((resolve, reject) => {
      let sql = `
        SELECT pt.*, 
               GROUP_CONCAT(DISTINCT l.name) as mentioned_locations,
               GROUP_CONCAT(DISTINCT l.name_cn) as mentioned_locations_cn
        FROM play_text pt
        LEFT JOIN locations l ON (
          LOWER(pt.text) LIKE '%' || LOWER(l.name) || '%' OR
          LOWER(pt.text) LIKE '%' || LOWER(l.historical_name) || '%'
        )
        WHERE pt.play_id = ?
      `;
      let params = [playId];
      
      if (act !== null) {
        sql += ' AND pt.act = ?';
        params.push(act);
        if (scene !== null) {
          sql += ' AND pt.scene = ?';
          params.push(scene);
        }
      }
      
      sql += ' GROUP BY pt.id ORDER BY pt.act, pt.scene, pt.line_number';
      
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else {
          resolve(rows.map(r => ({
            id: r.id,
            playId: r.play_id,
            act: r.act,
            scene: r.scene,
            lineNumber: r.line_number,
            speaker: r.speaker,
            text: r.text,
            mentionedLocations: r.mentioned_locations ? r.mentioned_locations.split(',') : [],
            mentionedLocationsCn: r.mentioned_locations_cn ? r.mentioned_locations_cn.split(',') : []
          })));
        }
      });
    });
  }

  getFullTextByPlay(playId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT pt.*, p.title as play_title, p.title_cn as play_title_cn
        FROM play_text pt
        JOIN plays p ON pt.play_id = p.id
        WHERE pt.play_id = ?
        ORDER BY pt.act, pt.scene, pt.line_number
      `;
      
      this.db.all(sql, [playId], (err, rows) => {
        if (err) reject(err);
        else {
          const structured = {
            playId: playId,
            title: rows[0]?.play_title,
            titleCn: rows[0]?.play_title_cn,
            acts: {}
          };
          
          rows.forEach(line => {
            const actKey = `Act ${line.act}`;
            const sceneKey = `Scene ${line.scene}`;
            
            if (!structured.acts[actKey]) {
              structured.acts[actKey] = {
                act: line.act,
                scenes: {}
              };
            }
            
            if (!structured.acts[actKey].scenes[sceneKey]) {
              structured.acts[actKey].scenes[sceneKey] = {
                scene: line.scene,
                lines: []
              };
            }
            
            structured.acts[actKey].scenes[sceneKey].lines.push({
              lineNumber: line.line_number,
              speaker: line.speaker,
              text: line.text
            });
          });
          
          resolve(structured);
        }
      });
    });
  }

  async analyzePlayWithLiteraryGIS(playId, options = {}) {
    await literaryGIS.initialize();
    
    const [scenes, playTexts, play] = await Promise.all([
      this.getScenesByPlayId(playId),
      this.getTextWithPlaceMentions(playId),
      this.getPlayById(playId)
    ]);
    
    const formattedTexts = playTexts.map(t => ({
      act: t.act,
      scene: t.scene,
      lineNumber: t.lineNumber,
      speaker: t.speaker,
      text: t.text
    }));
    
    const spatialNarrative = await literaryGIS.buildSpatialNarrative(
      playId,
      scenes,
      formattedTexts,
      { ...options, forceRebuild: true }
    );
    
    return {
      play,
      ...spatialNarrative
    };
  }

  async geotagPlayTexts(playId, options = {}) {
    await literaryGIS.initialize();
    
    const playTexts = await this.getTextWithPlaceMentions(playId);
    
    const formattedTexts = playTexts.map(t => ({
      act: t.act,
      scene: t.scene,
      lineNumber: t.lineNumber,
      speaker: t.speaker,
      text: t.text
    }));
    
    return await literaryGIS.batchGeotag(playId, formattedTexts, options);
  }

  async extractPlacesWithGIS(text, options = {}) {
    await literaryGIS.initialize();
    return await literaryGIS.analyzeText(text, options);
  }

  async getSpatialNarrativeTimeline(playId, options = {}) {
    await literaryGIS.initialize();
    
    const [scenes, playTexts] = await Promise.all([
      this.getScenesByPlayId(playId),
      this.getTextWithPlaceMentions(playId)
    ]);
    
    const formattedTexts = playTexts.map(t => ({
      act: t.act,
      scene: t.scene,
      lineNumber: t.lineNumber,
      speaker: t.speaker,
      text: t.text
    }));
    
    return await literaryGIS.buildSpatialNarrative(
      playId,
      scenes,
      formattedTexts,
      options
    );
  }

  async getGISStats() {
    await literaryGIS.initialize();
    return literaryGIS.getStats();
  }

  async searchLocationsInGIS(query) {
    await literaryGIS.initialize();
    return literaryGIS.searchLocations(query);
  }

  async lookupPlaceVariant(variantForm) {
    await literaryGIS.initialize();
    return literaryGIS.lookupVariant(variantForm);
  }

  async getPlaceVariants(canonicalName) {
    await literaryGIS.initialize();
    return literaryGIS.getCanonicalVariants(canonicalName);
  }

  async exportVariantLibrary() {
    await literaryGIS.initialize();
    return literaryGIS.exportVariantLibrary();
  }

  async getPlaceIndex() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT l.id, l.name, l.name_cn, l.lat, l.lng, l.country, l.historical_name,
               COUNT(DISTINCT pm.play_id) as play_count,
               COUNT(DISTINCT pm.id) as mention_count,
               GROUP_CONCAT(DISTINCT p.title) as play_titles,
               GROUP_CONCAT(DISTINCT p.title_cn) as play_titles_cn
        FROM locations l
        LEFT JOIN place_mentions pm ON l.id = pm.location_id
        LEFT JOIN plays p ON pm.play_id = p.id
        GROUP BY l.id
        HAVING play_count > 0
        ORDER BY mention_count DESC
      `;
      this.db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async getCharacterLocations(playId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT pt.speaker, 
               l.name as location_name, l.name_cn as location_name_cn,
               l.lat, l.lng, l.country,
               COUNT(*) as line_count
        FROM play_text pt
        JOIN locations l ON (
          LOWER(pt.text) LIKE '%' || LOWER(l.name) || '%' OR
          LOWER(pt.text) LIKE '%' || LOWER(COALESCE(l.historical_name, '')) || '%'
        )
        WHERE pt.play_id = ? AND pt.speaker IS NOT NULL
        GROUP BY pt.speaker, l.id
        ORDER BY pt.speaker, line_count DESC
      `;
      this.db.all(sql, [playId], (err, rows) => {
        if (err) reject(err);
        else {
          const characters = {};
          rows.forEach(r => {
            if (!characters[r.speaker]) {
              characters[r.speaker] = { name: r.speaker, locations: [] };
            }
            characters[r.speaker].locations.push({
              name: r.location_name, name_cn: r.location_name_cn,
              lat: r.lat, lng: r.lng, country: r.country, lineCount: r.line_count
            });
          });
          resolve(Object.values(characters));
        }
      });
    });
  }

  async comparePlaysSpatial(playIds) {
    const results = [];
    for (const id of playIds) {
      const play = await this.getPlayById(id);
      const scenes = await this.getScenesByPlayId(id);
      const mentions = await this.getPlaceMentionsByPlayId(id);
      const locationSet = new Set();
      scenes.forEach(s => { if (s.primaryLocation) locationSet.add(s.primaryLocation.name); });
      mentions.forEach(m => { if (m.location_name) locationSet.add(m.location_name); });
      results.push({ play, locationCount: locationSet.size, locations: Array.from(locationSet), sceneCount: scenes.length });
    }
    const sharedLocations = results.reduce((acc, curr) => {
      if (acc.length === 0) return curr.locations;
      return acc.filter(l => curr.locations.includes(l));
    }, []);
    return { plays: results, sharedLocations };
  }

  async getLocationTimeline(locationName) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT p.id as play_id, p.title, p.title_cn, p.year, p.genre,
               pm.act, pm.scene, pm.context
        FROM place_mentions pm
        JOIN plays p ON pm.play_id = p.id
        JOIN locations l ON pm.location_id = l.id
        WHERE l.name = ?
        ORDER BY p.year, pm.act, pm.scene
      `;
      this.db.all(sql, [locationName], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async getGenreSpatialStats() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT p.genre,
               COUNT(DISTINCT l.id) as location_count,
               COUNT(DISTINCT pm.id) as mention_count,
               GROUP_CONCAT(DISTINCT l.country) as countries
        FROM plays p
        JOIN place_mentions pm ON p.id = pm.play_id
        JOIN locations l ON pm.location_id = l.id
        GROUP BY p.genre
      `;
      this.db.all(sql, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  getScenesByPlayId(playId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT s.id, s.act, s.scene, s.description, s.sequence,
               l.id as location_id, l.name as location_name, l.name_cn as location_name_cn,
               l.lat, l.lng, l.country, l.historical_name
        FROM scenes s
        LEFT JOIN locations l ON s.location_id = l.id
        WHERE s.play_id = ?
        ORDER BY s.sequence, s.act, s.scene
      `;
      
      this.db.all(sql, [playId], (err, rows) => {
        if (err) reject(err);
        else {
          resolve(rows.map(row => ({
            id: row.id,
            act: row.act,
            scene: row.scene,
            description: row.description,
            sequence: row.sequence,
            primaryLocation: row.location_name ? {
              id: row.location_id,
              name: row.location_name,
              name_cn: row.location_name_cn,
              lat: row.lat,
              lng: row.lng,
              country: row.country,
              historical_name: row.historical_name
            } : null
          })));
        }
      });
    });
  }
}

const db = new Database();

module.exports = db;
