const http = require('http');

function httpRequest(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({ statusCode: res.statusCode, data, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function get(url) {
  return httpRequest({
    method: 'GET',
    hostname: 'localhost',
    port: 8088,
    path: '/api' + url,
    headers: { 'Content-Type': 'application/json' }
  });
}

function post(url, body) {
  return httpRequest({
    method: 'POST',
    hostname: 'localhost',
    port: 8088,
    path: '/api' + url,
    headers: { 'Content-Type': 'application/json' }
  }, body);
}

class TestRunner {
  constructor() {
    this.tests = [];
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      failedCases: []
    };
  }

  test(name, fn) {
    this.tests.push({ name, fn });
  }

  assert(condition, message) {
    this.results.total++;
    if (condition) {
      this.results.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.results.failed++;
      this.results.failedCases.push(message);
      console.log(`  ❌ ${message}`);
    }
    return condition;
  }

  assertNotNull(value, message) {
    const condition = value !== null && value !== undefined;
    this.results.total++;
    if (condition) {
      this.results.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.results.failed++;
      this.results.failedCases.push(`${message} - 值为: ${value}`);
      console.log(`  ❌ ${message}`);
      console.log(`     值为: ${value}`);
    }
    return condition;
  }

  assertContains(array, item, message) {
    const condition = array.some(a => {
      if (typeof a === 'string' && typeof item === 'string') {
        return a.toLowerCase().includes(item.toLowerCase());
      }
      if (a && typeof a === 'object' && a.name && typeof item === 'string') {
        return a.name.toLowerCase() === item.toLowerCase();
      }
      return JSON.stringify(a).includes(JSON.stringify(item));
    });
    this.results.total++;
    if (condition) {
      this.results.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.results.failed++;
      this.results.failedCases.push(`${message} - 未找到 ${item}`);
      console.log(`  ❌ ${message}`);
      console.log(`     未找到: ${item}`);
      console.log(`     可用项: ${array.map(a => (a && a.name) || a).join(', ')}`);
    }
    return condition;
  }

  assertEqual(actual, expected, message) {
    const condition = actual === expected;
    this.results.total++;
    if (condition) {
      this.results.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.results.failed++;
      this.results.failedCases.push(`${message} - 期望: ${expected}, 实际: ${actual}`);
      console.log(`  ❌ ${message}`);
      console.log(`     期望: ${expected}`);
      console.log(`     实际: ${actual}`);
    }
    return condition;
  }

  async run() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         文学GIS框架 v2.0 - 重构验证测试                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    for (const { name, fn } of this.tests) {
      console.log(`\n📋 ${name}`);
      console.log('─'.repeat(60));
      try {
        await fn();
      } catch (error) {
        this.results.failed++;
        this.results.failedCases.push(`${name} - 异常: ${error.message}`);
        console.log(`  ❌ 测试异常: ${error.message}`);
        console.log(`     堆栈: ${error.stack.substring(0, 200)}`);
      }
    }

    this.printSummary();
  }

  printSummary() {
    console.log('\n' + '═'.repeat(60));
    console.log('📊 测试结果汇总');
    console.log('─'.repeat(60));
    console.log(`  总测试数: ${this.results.total}`);
    console.log(`  ✅ 通过: ${this.results.passed}`);
    console.log(`  ❌ 失败: ${this.results.failed}`);
    console.log(`  通过率: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
    
    if (this.results.failedCases.length > 0) {
      console.log('\n❌ 失败用例明细:');
      console.log('─'.repeat(60));
      this.results.failedCases.forEach((fc, i) => {
        console.log(`  ${i + 1}. ${fc}`);
      });
    }
    
    console.log('\n' + '═'.repeat(60));
    
    if (this.results.failed > 0) {
      process.exit(1);
    }
  }
}

const runner = new TestRunner();

runner.test('测试1: 地名变体映射库功能验证', async () => {
  console.log('  🔍 测试地名变体映射库...');
  
  const statsResponse = await get('/gis/stats');
  runner.assert(statsResponse.statusCode === 200, 'GIS统计API响应正常');
  runner.assert(statsResponse.data.success === true, 'GIS统计API调用成功');
  
  const gisStats = statsResponse.data.data;
  console.log(`  📊 框架版本: ${gisStats.version}`);
  console.log(`  📍 规范地名: ${gisStats.modules.variantMapper.totalCanonicalNames}`);
  console.log(`  🔄 地名变体: ${gisStats.modules.variantMapper.totalVariants}`);
  
  runner.assert(gisStats.initialized === true, 'GIS框架已初始化');
  runner.assert(gisStats.modules.variantMapper.totalCanonicalNames >= 40, '规范地名不少于40个');
  runner.assert(gisStats.modules.variantMapper.totalVariants >= 200, '地名变体不少于200个');
  
  const lookupResponse = await get('/gis/variants/lookup?q=Venetia');
  runner.assert(lookupResponse.statusCode === 200, '地名变体查询API响应正常');
  runner.assert(lookupResponse.data.success === true, '地名变体查询成功');
  runner.assert(lookupResponse.data.found === true, '应找到Venetia的映射');
  runner.assert(lookupResponse.data.data.canonicalName === 'Venice', 'Venetia应映射到Venice');
  runner.assert(lookupResponse.data.data.canonicalNameCn === '威尼斯', '中文名称应为威尼斯');
  runner.assert(lookupResponse.data.data.type === 'historical_name', '变体类型应为historical_name');
  runner.assert(lookupResponse.data.data.period === 'renaissance', '时期应为renaissance');
  
  const variantsResponse = await get('/gis/variants/Venice');
  runner.assert(variantsResponse.statusCode === 200, '获取Venice变体API响应正常');
  runner.assert(variantsResponse.data.success === true, '获取Venice变体成功');
  runner.assert(variantsResponse.data.count >= 5, 'Venice变体不少于5个');
  
  const variantNames = variantsResponse.data.data.map(v => v.form);
  console.log(`  🔄 Venice变体: ${variantNames.slice(0, 5).join(', ')}...`);
  runner.assertContains(variantsResponse.data.data, 'Venetia', '应包含Venetia变体');
  runner.assertContains(variantsResponse.data.data, 'La Serenissima', '应包含La Serenissima变体');
  
  const libraryResponse = await get('/gis/variants/library');
  runner.assert(libraryResponse.statusCode === 200, '地名变体库导出API响应正常');
  runner.assert(libraryResponse.data.success === true, '地名变体库导出成功');
  runner.assert(libraryResponse.data.count >= 40, '变体库规范地名不少于40个');
  runner.assert(Array.isArray(libraryResponse.data.data.canonicalNames), 'canonicalNames应为数组');
});

runner.test('测试2: 文学GIS核心地名识别功能', async () => {
  console.log('  🔍 测试GIS地名识别功能...');
  
  const testTexts = [
    {
      text: 'In Venice, the merchant Antonio agreed to a bond with Shylock the Jew.',
      expected: ['Venice']
    },
    {
      text: 'Portia lived in Belmont, a beautiful estate outside the city.',
      expected: ['Belmont']
    },
    {
      text: 'Fair Verona, where we lay our scene, from ancient grudge break to new mutiny.',
      expected: ['Verona']
    },
    {
      text: 'Romeo was banished to Mantua, where he received false news of Juliet\'s death.',
      expected: ['Mantua']
    },
    {
      text: 'In Elsinore castle, the ghost of King Hamlet appeared to his son.',
      expected: ['Elsinore']
    },
    {
      text: 'The Scottish general Macbeth received prophecies from three witches.',
      expected: ['Scotland']
    },
    {
      text: 'Venetia, the Serene Republic, was a major trading power in the Renaissance.',
      expected: ['Venice']
    },
    {
      text: 'The fair city of Firenze was the birthplace of the Renaissance.',
      expected: ['Florence']
    }
  ];

  for (const testCase of testTexts) {
    const response = await post('/gis/extract/places', {
      text: testCase.text,
      minConfidence: 0.5,
      includeNetwork: true
    });
    
    runner.assert(response.statusCode === 200, 'GIS地名提取API响应正常');
    runner.assert(response.data.success === true, 'GIS地名提取成功');
    
    const extracted = response.data.data.mentions.map(m => m.location.name);
    const uniqueExtracted = [...new Set(extracted)];
    
    console.log(`  📝 文本: "${testCase.text.substring(0, 50)}..."`);
    console.log(`     期望: ${testCase.expected.join(', ')}`);
    console.log(`     实际: ${uniqueExtracted.join(', ')}`);
    
    for (const expected of testCase.expected) {
      runner.assertContains(uniqueExtracted, expected, `应提取到 ${expected}`);
    }
    
    runner.assert(Array.isArray(response.data.data.uniqueLocations), 'uniqueLocations应为数组');
    runner.assert(Array.isArray(response.data.data.mentions), 'mentions应为数组');
    runner.assert(response.data.data.totalMentions >= 1, '应至少提取到1个地名');
    
    if (response.data.data.placeNetwork) {
      runner.assert(Array.isArray(response.data.data.placeNetwork.nodes), 'placeNetwork.nodes应为数组');
      runner.assert(Array.isArray(response.data.data.placeNetwork.edges), 'placeNetwork.edges应为数组');
    }
  }
});

runner.test('测试3: 结构化文本地理标注功能', async () => {
  console.log('  🔍 测试结构化文本地理标注...');
  
  const geotagResponse = await get('/gis/plays/1/geotag');
  runner.assert(geotagResponse.statusCode === 200, '地理标注API响应正常');
  runner.assert(geotagResponse.data.success === true, '地理标注成功');
  
  const result = geotagResponse.data.data;
  console.log(`  📊 标注统计: ${result.successful}/${result.total} 成功`);
  
  runner.assert(result.total > 0, '应标注至少1条文本');
  runner.assert(result.successful > 0, '至少1条标注成功');
  runner.assert(Array.isArray(result.results), 'results应为数组');
  runner.assert(result.aggregateStats, '应包含aggregateStats');
  
  if (result.successful > 0) {
    const firstSuccess = result.results.find(r => !r.error);
    if (firstSuccess) {
      console.log(`  📋 标注字段: ${Object.keys(firstSuccess).join(', ')}`);
      
      runner.assertNotNull(firstSuccess.id, '标注应包含id');
      runner.assertNotNull(firstSuccess.playId, '标注应包含playId');
      runner.assertNotNull(firstSuccess.act, '标注应包含act');
      runner.assertNotNull(firstSuccess.scene, '标注应包含scene');
      runner.assertNotNull(firstSuccess.lineNumber, '标注应包含lineNumber');
      runner.assertNotNull(firstSuccess.text, '标注应包含text');
      runner.assertNotNull(firstSuccess.mentionedLocations, '标注应包含mentionedLocations');
      runner.assertNotNull(firstSuccess.mentionedLocationsCn, '标注应包含mentionedLocationsCn');
      runner.assertNotNull(firstSuccess.geotagging, '标注应包含geotagging');
      runner.assertNotNull(firstSuccess.spatialSignificance, '标注应包含spatialSignificance');
      
      runner.assert(Array.isArray(firstSuccess.mentionedLocations), 'mentionedLocations应为数组');
      runner.assert(Array.isArray(firstSuccess.mentionedLocationsCn), 'mentionedLocationsCn应为数组');
      runner.assert(typeof firstSuccess.spatialSignificance === 'number', 'spatialSignificance应为数字');
      runner.assert(firstSuccess.spatialSignificance >= 0 && firstSuccess.spatialSignificance <= 1, 
        'spatialSignificance应在0-1之间');
      
      if (firstSuccess.variantAnalysis) {
        runner.assertNotNull(firstSuccess.variantAnalysis.totalVariantsUsed, 
          'variantAnalysis应包含totalVariantsUsed');
        runner.assertNotNull(firstSuccess.variantAnalysis.byType, 
          'variantAnalysis应包含byType');
        runner.assertNotNull(firstSuccess.variantAnalysis.byPeriod, 
          'variantAnalysis应包含byPeriod');
      }
    }
  }
  
  const stats = result.aggregateStats;
  runner.assertNotNull(stats.totalMentions, 'aggregateStats应包含totalMentions');
  runner.assertNotNull(stats.uniqueLocations, 'aggregateStats应包含uniqueLocations');
  runner.assert(Array.isArray(stats.uniqueLocations), 'uniqueLocations应为数组');
  runner.assert(typeof stats.spatialSignificanceAvg === 'number', 'spatialSignificanceAvg应为数字');
  runner.assertNotNull(stats.byAct, 'aggregateStats应包含byAct');
  runner.assertNotNull(stats.bySpeaker, 'aggregateStats应包含bySpeaker');
});

runner.test('测试4: 空间叙事时间线功能', async () => {
  console.log('  🔍 测试空间叙事时间线...');
  
  const narrativeResponse = await get('/gis/plays/1/spatial-narrative');
  runner.assert(narrativeResponse.statusCode === 200, '空间叙事API响应正常');
  runner.assert(narrativeResponse.data.success === true, '空间叙事分析成功');
  
  const narrative = narrativeResponse.data.data;
  console.log(`  🎭 戏剧: ${narrative.play.title_cn}`);
  console.log(`  📍 场景数: ${narrative.totalScenes}`);
  console.log(`  🔄 空间轨迹: ${narrative.locationTrajectory.length} 个位置`);
  
  runner.assertNotNull(narrative.play, '应包含play信息');
  runner.assertNotNull(narrative.spatialTimeline, '应包含spatialTimeline');
  runner.assert(Array.isArray(narrative.spatialTimeline), 'spatialTimeline应为数组');
  runner.assert(narrative.spatialTimeline.length > 0, 'spatialTimeline应包含数据');
  
  const firstEntry = narrative.spatialTimeline[0];
  runner.assertNotNull(firstEntry.sequence, '时间线条目应包含sequence');
  runner.assertNotNull(firstEntry.act, '时间线条目应包含act');
  runner.assertNotNull(firstEntry.scene, '时间线条目应包含scene');
  runner.assertNotNull(firstEntry.narrativeType, '时间线条目应包含narrativeType');
  
  const validNarrativeTypes = ['exposition', 'rising_action', 'climax', 'falling_action', 'resolution'];
  runner.assert(validNarrativeTypes.includes(firstEntry.narrativeType), 
    `narrativeType应为有效值: ${validNarrativeTypes.join(', ')}`);
  
  runner.assertNotNull(narrative.locationTrajectory, '应包含locationTrajectory');
  runner.assert(Array.isArray(narrative.locationTrajectory), 'locationTrajectory应为数组');
  
  runner.assertNotNull(narrative.spatialHeatmap, '应包含spatialHeatmap');
  runner.assert(Array.isArray(narrative.spatialHeatmap), 'spatialHeatmap应为数组');
  runner.assert(narrative.spatialHeatmap.length > 0, 'spatialHeatmap应包含数据');
  
  runner.assert(narrative.spatialHeatmap.some(h => h.name === 'Venice'), 
    '热力图应包含Venice');
  runner.assert(narrative.spatialHeatmap.some(h => h.name === 'Belmont'), 
    '热力图应包含Belmont');
  
  runner.assertNotNull(narrative.spatialLayers, '应包含spatialLayers');
  runner.assertNotNull(narrative.spatialLayers.sceneLocations, 'spatialLayers应包含sceneLocations');
  runner.assertNotNull(narrative.spatialLayers.textLocations, 'spatialLayers应包含textLocations');
  runner.assertNotNull(narrative.spatialLayers.movementPaths, 'spatialLayers应包含movementPaths');
  runner.assertNotNull(narrative.spatialLayers.narrativeZones, 'spatialLayers应包含narrativeZones');
  runner.assertNotNull(narrative.spatialLayers.symbolicLocations, 'spatialLayers应包含symbolicLocations');
  
  runner.assertNotNull(narrative.temporalMetrics, '应包含temporalMetrics');
  runner.assertNotNull(narrative.temporalMetrics.locationChanges, 'temporalMetrics应包含locationChanges');
  runner.assertNotNull(narrative.temporalMetrics.averageScenesPerLocation, 'temporalMetrics应包含averageScenesPerLocation');
  runner.assertNotNull(narrative.temporalMetrics.byAct, 'temporalMetrics应包含byAct');
  runner.assert(Array.isArray(narrative.temporalMetrics.byAct), 'byAct应为数组');
  
  runner.assertNotNull(narrative.narrativeArc, '应包含narrativeArc');
  runner.assertNotNull(narrative.narrativeArc.phases, 'narrativeArc应包含phases');
  runner.assertNotNull(narrative.narrativeArc.keyMoments, 'narrativeArc应包含keyMoments');
  runner.assertNotNull(narrative.narrativeArc.spatialPivotPoints, 'narrativeArc应包含spatialPivotPoints');
  
  runner.assertNotNull(narrative.narrativeAnnotations, '应包含narrativeAnnotations');
  runner.assert(Array.isArray(narrative.narrativeAnnotations), 'narrativeAnnotations应为数组');
  
  runner.assertNotNull(narrative.variantAnalysis, '应包含variantAnalysis');
  runner.assertNotNull(narrative.variantAnalysis.totalVariantMentions, 'variantAnalysis应包含totalVariantMentions');
  runner.assertNotNull(narrative.variantAnalysis.byType, 'variantAnalysis应包含byType');
  runner.assertNotNull(narrative.variantAnalysis.byPeriod, 'variantAnalysis应包含byPeriod');
  runner.assertNotNull(narrative.variantAnalysis.byLocation, 'variantAnalysis应包含byLocation');
});

runner.test('测试5: 可视化数据导出功能', async () => {
  console.log('  🔍 测试可视化数据导出...');
  
  const vizResponse = await get('/gis/plays/1/visualization');
  runner.assert(vizResponse.statusCode === 200, '可视化数据API响应正常');
  runner.assert(vizResponse.data.success === true, '可视化数据获取成功');
  
  const vizData = vizResponse.data.data;
  console.log(`  📊 位置点: ${vizData.locations.length}`);
  console.log(`  🔄 移动路径: ${vizData.paths.length}`);
  console.log(`  📍 时间线: ${vizData.timeline.length}`);
  
  runner.assertNotNull(vizData.locations, '应包含locations');
  runner.assert(Array.isArray(vizData.locations), 'locations应为数组');
  runner.assert(vizData.locations.length > 0, 'locations应包含数据');
  
  const firstLoc = vizData.locations[0];
  runner.assertNotNull(firstLoc.name, '位置应包含name');
  runner.assertNotNull(firstLoc.lat, '位置应包含lat');
  runner.assertNotNull(firstLoc.lng, '位置应包含lng');
  runner.assertNotNull(firstLoc.normalizedCount, '位置应包含normalizedCount');
  runner.assert(typeof firstLoc.normalizedCount === 'number', 'normalizedCount应为数字');
  runner.assert(firstLoc.normalizedCount >= 0 && firstLoc.normalizedCount <= 1, 
    'normalizedCount应在0-1之间');
  
  runner.assertNotNull(vizData.paths, '应包含paths');
  runner.assert(Array.isArray(vizData.paths), 'paths应为数组');
  
  if (vizData.paths.length > 0) {
    const firstPath = vizData.paths[0];
    runner.assertNotNull(firstPath.from, '路径应包含from');
    runner.assertNotNull(firstPath.to, '路径应包含to');
    runner.assertNotNull(firstPath.significance, '路径应包含significance');
    runner.assertNotNull(firstPath.distance, '路径应包含distance');
  }
  
  runner.assertNotNull(vizData.timeline, '应包含timeline');
  runner.assert(Array.isArray(vizData.timeline), 'timeline应为数组');
  runner.assert(vizData.timeline.length > 0, 'timeline应包含数据');
  
  runner.assertNotNull(vizData.heatmap, '应包含heatmap');
  runner.assert(Array.isArray(vizData.heatmap), 'heatmap应为数组');
  
  runner.assertNotNull(vizData.narrativeArc, '应包含narrativeArc');
  runner.assertNotNull(vizData.annotations, '应包含annotations');
  runner.assert(Array.isArray(vizData.annotations), 'annotations应为数组');
  
  runner.assertNotNull(vizData.variantAnalysis, '应包含variantAnalysis');
});

runner.test('测试6: 《罗密欧与朱丽叶》空间叙事验证', async () => {
  console.log('  🔍 验证《罗密欧与朱丽叶》空间叙事...');
  
  const narrativeResponse = await get('/gis/plays/2/spatial-narrative');
  runner.assert(narrativeResponse.statusCode === 200, '《罗密欧与朱丽叶》空间叙事API响应正常');
  
  const narrative = narrativeResponse.data.data;
  console.log(`  🎭 戏剧: ${narrative.play.title_cn}`);
  
  const timeline = narrative.spatialTimeline;
  runner.assert(timeline.length > 0, '时间线应包含数据');
  
  const locations = timeline
    .filter(t => t.primaryLocation)
    .map(t => t.primaryLocation.name);
  const uniqueLocations = [...new Set(locations)];
  
  console.log(`  📍 提取到的地点: ${uniqueLocations.join(', ')}`);
  
  runner.assert(uniqueLocations.includes('Verona'), '应包含Verona');
  runner.assert(uniqueLocations.includes('Mantua'), '应包含Mantua');
  
  const mantuaScenes = timeline.filter(t => 
    t.primaryLocation && t.primaryLocation.name === 'Mantua'
  );
  runner.assert(mantuaScenes.length >= 1, '应至少有1个Mantua场景');
  
  const mantuaScene = mantuaScenes[0];
  runner.assertEqual(mantuaScene.act, 5, 'Mantua场景应在第5幕');
  runner.assertEqual(mantuaScene.scene, 1, 'Mantua场景应在第5幕第1场');
  runner.assertEqual(mantuaScene.narrativeType, 'rising_action', 'Mantua场景属于上升阶段');
  
  const veronaScenes = timeline.filter(t => 
    t.primaryLocation && t.primaryLocation.name === 'Verona'
  );
  runner.assert(veronaScenes.length >= 20, 'Verona场景不少于20个');
  
  const heatmap = narrative.spatialHeatmap;
  runner.assert(heatmap.some(h => h.name === 'Verona' && h.intensity > 50), 
    'Verona的热力强度应大于50%');
  
  if (narrative.spatialLayers.symbolicLocations.length > 0) {
    const symbolic = narrative.spatialLayers.symbolicLocations[0];
    runner.assert(symbolic.name === 'Verona', 'Verona应为象征性地点');
    runner.assert(typeof symbolic.symbolicSignificance === 'number', '象征性重要性应为数字');
    runner.assert(symbolic.symbolicSignificance > 0.5, 'Verona象征性重要性应大于0.5');
  }
  
  const movementPatterns = narrative.movementPatterns;
  runner.assertNotNull(movementPatterns.totalTransitions, 'movementPatterns应包含totalTransitions');
  runner.assertNotNull(movementPatterns.frequentLocations, 'movementPatterns应包含frequentLocations');
  runner.assert(movementPatterns.frequentLocations.includes('Verona'), 
    'Verona应为频繁出现的地点');
});

runner.test('测试7: 时间线排序验证', async () => {
  console.log('  🔍 验证时间线排序正确性...');
  
  const narrativeResponse = await get('/gis/plays/1/spatial-narrative');
  const timeline = narrativeResponse.data.data.spatialTimeline;
  
  let isSorted = true;
  let firstError = null;
  
  for (let i = 1; i < timeline.length; i++) {
    const prev = timeline[i - 1];
    const curr = timeline[i];
    
    if (curr.sequence < prev.sequence) {
      isSorted = false;
      firstError = `索引${i}: sequence ${curr.sequence} < 前一个 ${prev.sequence}`;
      break;
    }
    
    if (curr.sequence === prev.sequence) {
      if (curr.act < prev.act) {
        isSorted = false;
        firstError = `索引${i}: act ${curr.act} < 前一个 ${prev.act}`;
        break;
      }
      if (curr.act === prev.act && curr.scene < prev.scene) {
        isSorted = false;
        firstError = `索引${i}: scene ${curr.scene} < 前一个 ${prev.scene}`;
        break;
      }
    }
  }
  
  runner.assert(isSorted, `时间线排序正确${firstError ? ` - 错误: ${firstError}` : ''}`);
  
  if (isSorted) {
    console.log(`  ✅ 时间线排序验证通过`);
    console.log(`     序列范围: ${timeline[0].sequence} → ${timeline[timeline.length - 1].sequence}`);
    console.log(`     总场景数: ${timeline.length}`);
  }
  
  const narrativeTypes = timeline.map(t => t.narrativeType);
  const typeSequence = [...new Set(narrativeTypes)];
  const expectedSequence = ['exposition', 'rising_action', 'climax', 'falling_action', 'resolution'];
  
  const isNarrativeProgression = expectedSequence.every(type => 
    typeSequence.includes(type)
  );
  
  runner.assert(isNarrativeProgression, 
    `时间线应包含完整叙事阶段: ${expectedSequence.join(', ')}`);
  console.log(`  📖 叙事阶段: ${typeSequence.join(' → ')}`);
});

runner.test('测试8: 地名变体识别验证', async () => {
  console.log('  🔍 验证地名变体识别能力...');
  
  const variantTests = [
    { variant: 'Venetia', canonical: 'Venice' },
    { variant: 'La Serenissima', canonical: 'Venice' },
    { variant: 'Firenze', canonical: 'Florence' },
    { variant: 'Florentia', canonical: 'Florence' },
    { variant: 'Roma', canonical: 'Rome' },
    { variant: 'the Eternal City', canonical: 'Rome' },
    { variant: 'Alba', canonical: 'Scotland' },
    { variant: 'Caledonia', canonical: 'Scotland' },
    { variant: 'Helsingør', canonical: 'Elsinore' },
    { variant: 'Dunedin', canonical: 'Edinburgh' },
    { variant: 'Mantova', canonical: 'Mantua' },
    { variant: 'Patavium', canonical: 'Padua' },
    { variant: 'the Ottoman Empire', canonical: 'Turkey' },
    { variant: 'Asia Minor', canonical: 'Turkey' }
  ];

  for (const test of variantTests) {
    const response = await get(`/gis/variants/lookup?q=${encodeURIComponent(test.variant)}`);
    runner.assert(response.statusCode === 200, `查询 ${test.variant} API响应正常`);
    runner.assert(response.data.found === true, `应找到 ${test.variant}`);
    runner.assertEqual(response.data.data.canonicalName, test.canonical, 
      `${test.variant} 应映射到 ${test.canonical}`);
  }
  
  console.log('  ✅ 所有地名变体映射验证通过');
  
  const textResponse = await post('/gis/extract/places', {
    text: 'In Venetia, the merchant traded with the Florentine Republic. The Eternal City of Roma was the center of the ancient world. Alba, the ancient name of Scotland, was known to the Romans.',
    minConfidence: 0.5
  });
  
  const extractedNames = textResponse.data.data.mentions.map(m => m.location.name);
  const uniqueNames = [...new Set(extractedNames)];
  
  console.log(`  📝 变体文本提取: ${uniqueNames.join(', ')}`);
  
  runner.assert(uniqueNames.includes('Venice'), 'Venetia应识别为Venice');
  runner.assert(uniqueNames.includes('Florence'), 'Florentine Republic应识别为Florence');
  runner.assert(uniqueNames.includes('Rome'), 'Roma和Eternal City应识别为Rome');
  runner.assert(uniqueNames.includes('Scotland'), 'Alba应识别为Scotland');
  
  const variantAnalysis = textResponse.data.data.mentions
    .filter(m => m.resolvedFromVariant)
    .map(m => ({
      matched: m.matchedText,
      canonical: m.canonicalName,
      type: m.variantType
    }));
  
  console.log(`  🔄 解析的变体: ${JSON.stringify(variantAnalysis, null, 2)}`);
  
  runner.assert(variantAnalysis.length > 0, '应解析到地名变体');
});

runner.test('测试9: 地点搜索和缓存功能', async () => {
  console.log('  🔍 测试地点搜索和缓存...');
  
  const searchResponse = await get('/gis/locations/search?q=Venice');
  runner.assert(searchResponse.statusCode === 200, '地点搜索API响应正常');
  runner.assert(searchResponse.data.success === true, '地点搜索成功');
  runner.assert(searchResponse.data.count >= 1, '应至少找到1个地点');
  
  const searchResults = searchResponse.data.data;
  console.log(`  🔍 搜索"Venice"结果: ${searchResults.length} 个`);
  
  runner.assert(searchResults.some(r => r.name === 'Venice'), '搜索结果应包含Venice');
  
  const italySearch = await get('/gis/locations/search?q=Italy');
  runner.assert(italySearch.data.count >= 5, '搜索Italy应至少找到5个地点');
  
  const clearCacheResponse = await get('/gis/clear-cache');
  runner.assert(clearCacheResponse.statusCode === 200, '清除缓存API响应正常');
  runner.assert(clearCacheResponse.data.success === true, '缓存清除成功');
  console.log(`  🧹 缓存已清除: ${clearCacheResponse.data.message}`);
  
  const statsAfter = await get('/gis/stats');
  runner.assert(statsAfter.data.success === true, '获取统计成功');
});

runner.test('测试10: 向后兼容性验证', async () => {
  console.log('  🔍 验证向后兼容性...');
  
  const oldTimelineResponse = await get('/plays/1/timeline');
  runner.assert(oldTimelineResponse.statusCode === 200, '旧时间线API响应正常');
  runner.assert(oldTimelineResponse.data.success === true, '旧时间线API调用成功');
  
  const oldData = oldTimelineResponse.data.data;
  runner.assertNotNull(oldData.timeline, '旧API应包含timeline');
  runner.assert(oldData.timeline.length > 0, '旧API时间线应包含数据');
  
  const oldLocations = oldData.timeline
    .filter(t => t.location)
    .map(t => t.location.name);
  const oldUniqueLocations = [...new Set(oldLocations)];
  
  console.log(`  📍 旧API提取地点: ${oldUniqueLocations.join(', ')}`);
  runner.assert(oldUniqueLocations.includes('Venice'), '旧API应包含Venice');
  runner.assert(oldUniqueLocations.includes('Belmont'), '旧API应包含Belmont');
  
  const oldExtractResponse = await post('/extract/places', {
    text: 'In Venice, there was a merchant.',
    playId: 1
  });
  runner.assert(oldExtractResponse.statusCode === 200, '旧地名提取API响应正常');
  runner.assert(oldExtractResponse.data.success === true, '旧地名提取API调用成功');
  runner.assert(oldExtractResponse.data.data.totalMentions >= 1, '旧API应提取到地名');
  
  const oldSearchResponse = await get('/search/text?q=Venice');
  runner.assert(oldSearchResponse.statusCode === 200, '旧文本搜索API响应正常');
  runner.assert(oldSearchResponse.data.success === true, '旧文本搜索API调用成功');
  
  console.log('  ✅ 所有旧API均正常工作，向后兼容性验证通过');
});

(async () => {
  try {
    await runner.run();
  } catch (error) {
    console.error('测试运行异常:', error);
    process.exit(1);
  }
})();
