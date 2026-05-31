const natural = require('natural');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const tokenizer = new natural.WordTokenizer();
const dbPath = path.join(__dirname, '..', 'database', 'shakespeare.db');

class PlaceNameExtractor {
  constructor() {
    this.locationPatterns = [];
    this.loadLocationData();
  }

  loadLocationData() {
    return new Promise((resolve, reject) => {
      const db = new sqlite3.Database(dbPath);
      db.all('SELECT name, name_cn, lat, lng, country, historical_name FROM locations', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          this.locationPatterns = rows.map(loc => ({
            name: loc.name,
            nameLower: loc.name.toLowerCase(),
            name_cn: loc.name_cn,
            lat: loc.lat,
            lng: loc.lng,
            country: loc.country,
            historicalName: loc.historical_name,
            aliases: this.generateAliases(loc)
          }));
          console.log(`已加载 ${this.locationPatterns.length} 个地名模式`);
          resolve();
        }
        db.close();
      });
    });
  }

  generateAliases(location) {
    const aliases = [];
    aliases.push(location.name.toLowerCase());
    
    if (location.historical_name) {
      aliases.push(location.historical_name.toLowerCase());
    }
    
    const renaissanceAliases = {
      'Venice': ['Venetia', 'the Serenissima', 'La Serenissima', 'Serene Republic', 'the Republic of Venice', 'Venice Republic'],
      'Padua': ['Patavium', 'the University of Padua', 'Paduan', 'Padua city'],
      'Verona': ['the city of Verona', 'Veronan', 'Verona town'],
      'Mantua': ['Mantova', 'the Duchy of Mantua', 'Mantuan'],
      'Florence': ['Florentia', 'Firenze', 'the Florentine Republic', 'Tuscany', 'Florentine'],
      'Rome': ['Roma', 'the Eternal City', 'the city of Rome', 'Roman', 'the Holy City'],
      'Naples': ['Neapolis', 'Napoli', 'the Kingdom of Naples', 'Neapolitan'],
      'Milan': ['Mediolanum', 'Milano', 'the Duchy of Milan', 'Milanese'],
      'Genoa': ['Genua', 'Genova', 'the Republic of Genoa', 'Genoese'],
      'Sicily': ['Sicilia', 'the island of Sicily', 'Sicilian'],
      'Paris': ['Lutetia', 'the city of Paris', 'Parisian', 'the French court'],
      'London': ['Londinium', 'the city of London', 'London town', 'the English court'],
      'Elsinore': ['Helsingør', 'the castle of Elsinore', 'Kronborg', 'the Danish court'],
      'Copenhagen': ['the Danish capital', 'Copenhagen town'],
      'Vienna': ['Vindobona', 'Wien', 'the Austrian court', 'the Hapsburg court'],
      'Athens': ['Athenae', 'the city of Athens', 'Athenian', 'Greece'],
      'Cyprus': ['Kypros', 'the isle of Cyprus', 'Cypriot'],
      'Bohemia': ['Boiohaemum', 'the Kingdom of Bohemia', 'Bohemian'],
      'Navarre': ['Navarra', 'the Kingdom of Navarre', 'Navarrese'],
      'Scotland': ['Alba', 'Caledonia', 'the Scottish kingdom', 'the land of the Scots'],
      'Edinburgh': ['Dunedin', 'the Scottish capital', 'Edinburgh town'],
      'Troy': ['Ilium', 'the city of Troy', 'Trojan'],
      'Crete': ['Candia', 'the isle of Crete', 'Cretan'],
      'Rhodes': ['Rhodus', 'the isle of Rhodes', 'Rhodian'],
      'Messina': ['Messana', 'the city of Messina', 'Messinese'],
      'Antioch': ['Antiochia', 'the city of Antioch', 'Antiochian'],
      'Ephesus': ['Ephesos', 'the city of Ephesus', 'Ephesian'],
      'Smyrna': ['the city of Smyrna', 'Smyrnean'],
      'Tarsus': ['Tarsos', 'the city of Tarsus', 'Tarsian'],
      'Pisa': ['Pisae', 'the city of Pisa', 'Pisan'],
      'Siena': ['Sena', 'the Republic of Siena', 'Sienese'],
      'Bologna': ['Bononia', 'the University of Bologna', 'Bolognese'],
      'Ferrara': ['Ferraria', 'the Duchy of Ferrara', 'Ferrarese'],
      'Ravenna': ['the city of Ravenna', 'Ravenna town'],
      'Lucca': ['Luca', 'the Republic of Lucca', 'Luccan'],
      'Barcelona': ['Barcino', 'the city of Barcelona', 'Catalan', 'Catalonia'],
      'Seville': ['Hispalis', 'Sevilla', 'the city of Seville', 'Andalusia'],
      'Granada': ['Garnata', 'the Kingdom of Granada', 'Granadine'],
      'Antwerp': ['Antverpia', 'the city of Antwerp', 'Antwerpian', 'the Spanish Netherlands'],
      'Augsburg': ['Augusta', 'the city of Augsburg', 'Augsburgian', 'the Fugger city'],
      'Nuremberg': ['Nuremberga', 'the city of Nuremberg', 'Nurembergian'],
      'Prague': ['Praga', 'the city of Prague', 'Bohemian capital', 'the Bohemian court'],
      'Krakow': ['Cracovia', 'the city of Krakow', 'Cracovian', 'the Polish capital'],
      'Hungary': ['the Kingdom of Hungary', 'Hungarian', 'Magyar'],
      'France': ['the French kingdom', 'the realm of France', 'Gaul'],
      'England': ['the English kingdom', 'Albion', 'the realm of England', 'Britain'],
      'Italy': ['Italia', 'the Italian peninsula', 'the land of Italy'],
      'Spain': ['Hispania', 'the Spanish kingdom', 'the realm of Spain', 'Castile', 'Aragon'],
      'Portugal': ['Lusitania', 'the Portuguese kingdom', 'the realm of Portugal'],
      'Germany': ['Germania', 'the Holy Roman Empire', 'the German lands'],
      'Greece': ['Hellas', 'the Greek lands', 'the Peloponnese', 'Morea'],
      'Turkey': ['Anatolia', 'the Ottoman Empire', 'Asia Minor'],
      'Egypt': ['Aegyptus', 'the land of Egypt', 'the Nile delta'],
      'Illyria': ['Illyricum', 'the Illyrian coast', 'Dalmatia'],
      'Roussillon': ['Ruscinium', 'the County of Roussillon', 'Roussillon region'],
      'Milan': ['Mediolanum', 'the Duchy of Milan', 'the Ambrosian Republic', 'Milano']
    };
    
    if (renaissanceAliases[location.name]) {
      renaissanceAliases[location.name].forEach(alias => {
        aliases.push(alias.toLowerCase());
      });
    }
    
    const nameVariations = [
      location.name,
      `the city of ${location.name}`,
      `fair ${location.name}`,
      `sweet ${location.name}`,
      `good ${location.name}`,
      `noble ${location.name}`,
      `ancient ${location.name}`,
      `famous ${location.name}`,
      `royal ${location.name}`
    ];
    
    nameVariations.forEach(v => aliases.push(v.toLowerCase()));
    return [...new Set(aliases)];
  }

  extractPlaceMentions(text) {
    const mentions = [];
    const tokens = tokenizer.tokenize(text.toLowerCase());
    const sentences = text.split(/[.!?]+/);
    
    this.locationPatterns.forEach(location => {
      location.aliases.forEach(alias => {
        const aliasTokens = tokenizer.tokenize(alias);
        
        for (let i = 0; i <= tokens.length - aliasTokens.length; i++) {
          let match = true;
          for (let j = 0; j < aliasTokens.length; j++) {
            if (tokens[i + j] !== aliasTokens[j]) {
              match = false;
              break;
            }
          }
          
          if (match) {
            const contextSentence = this.findContextSentence(sentences, alias, tokens, i);
            
            const existing = mentions.find(m => 
              m.location.name === location.name && 
              m.tokenIndex === i
            );
            
            if (!existing) {
              mentions.push({
                location: {
                  name: location.name,
                  name_cn: location.name_cn,
                  lat: location.lat,
                  lng: location.lng,
                  country: location.country
                },
                matchedText: alias,
                tokenIndex: i,
                context: contextSentence,
                confidence: this.calculateConfidence(alias, text)
              });
            }
          }
        }
      });
    });
    
    mentions.sort((a, b) => a.tokenIndex - b.tokenIndex);
    
    return this.mergeOverlappingMentions(mentions);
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

  calculateConfidence(matchedAlias, text) {
    let confidence = 0.5;
    
    if (text.includes(matchedAlias)) {
      confidence += 0.2;
    }
    
    if (matchedAlias.length > 5) {
      confidence += 0.1;
    }
    
    if (/^[A-Z]/.test(matchedAlias)) {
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

  extractFromPlayText(playId, textContent) {
    const mentions = this.extractPlaceMentions(textContent);
    
    const locationCounts = {};
    mentions.forEach(m => {
      const key = m.location.name;
      if (!locationCounts[key]) {
        locationCounts[key] = {
          location: m.location,
          count: 0,
          mentions: []
        };
      }
      locationCounts[key].count++;
      locationCounts[key].mentions.push({
        context: m.context,
        confidence: m.confidence
      });
    });
    
    return {
      playId,
      totalMentions: mentions.length,
      uniqueLocations: Object.values(locationCounts).sort((a, b) => b.count - a.count),
      mentions
    };
  }

  async analyzePlayScenes(playId) {
    return new Promise((resolve, reject) => {
      const db = new sqlite3.Database(dbPath);
      
      const sql = `
        SELECT s.id, s.act, s.scene, s.description, s.sequence,
               l.name as location_name, l.name_cn as location_name_cn,
               l.lat, l.lng, l.country
        FROM scenes s
        LEFT JOIN locations l ON s.location_id = l.id
        WHERE s.play_id = ?
        ORDER BY s.sequence
      `;
      
      db.all(sql, [playId], (err, scenes) => {
        if (err) {
          reject(err);
          db.close();
          return;
        }
        
        const analyzedScenes = scenes.map(scene => {
          let location = null;
          if (scene.location_name) {
            location = {
              name: scene.location_name,
              name_cn: scene.location_name_cn,
              lat: scene.lat,
              lng: scene.lng,
              country: scene.country
            };
          }
          
          const textMentions = scene.description 
            ? this.extractPlaceMentions(scene.description)
            : [];
          
          return {
            sceneId: scene.id,
            act: scene.act,
            scene: scene.scene,
            sequence: scene.sequence,
            description: scene.description,
            primaryLocation: location,
            additionalMentions: textMentions.filter(
              m => !location || m.location.name !== location.name
            )
          };
        });
        
        const locationFrequency = {};
        analyzedScenes.forEach(scene => {
          if (scene.primaryLocation) {
            const key = scene.primaryLocation.name;
            if (!locationFrequency[key]) {
              locationFrequency[key] = {
                location: scene.primaryLocation,
                sceneCount: 0,
                scenes: []
              };
            }
            locationFrequency[key].sceneCount++;
            locationFrequency[key].scenes.push({
              act: scene.act,
              scene: scene.scene,
              description: scene.description
            });
          }
        });
        
        resolve({
          playId,
          totalScenes: analyzedScenes.length,
          scenes: analyzedScenes,
          locationTimeline: this.buildLocationTimeline(analyzedScenes),
          locationStats: Object.values(locationFrequency).sort((a, b) => b.sceneCount - a.sceneCount)
        });
        
        db.close();
      });
    });
  }

  buildLocationTimeline(scenes) {
    const timeline = [];
    let previousLocation = null;
    
    const sortedScenes = [...scenes].sort((a, b) => {
      if (a.sequence !== b.sequence) {
        return a.sequence - b.sequence;
      }
      if (a.act !== b.act) {
        return a.act - b.act;
      }
      return a.scene - b.scene;
    });
    
    sortedScenes.forEach((scene, index) => {
      if (scene.primaryLocation) {
        const locationChange = previousLocation && 
          previousLocation.name !== scene.primaryLocation.name;
        
        timeline.push({
          sequence: scene.sequence,
          act: scene.act,
          scene: scene.scene,
          location: scene.primaryLocation,
          description: scene.description,
          isLocationChange: locationChange,
          fromLocation: locationChange ? previousLocation : null,
          sceneIndex: index
        });
        
        previousLocation = scene.primaryLocation;
      }
    });
    
    return timeline.sort((a, b) => {
      if (a.sequence !== b.sequence) {
        return a.sequence - b.sequence;
      }
      if (a.act !== b.act) {
        return a.act - b.act;
      }
      return a.scene - b.scene;
    });
  }
}

const extractor = new PlaceNameExtractor();

module.exports = extractor;
