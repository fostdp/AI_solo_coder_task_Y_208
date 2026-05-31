const assert = require('assert');
const http = require('http');

const API_BASE = 'http://localhost:8088/api';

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
          resolve({ statusCode: res.statusCode, data });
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

  assertEqual(actual, expected, message) {
    const condition = JSON.stringify(actual) === JSON.stringify(expected);
    this.results.total++;
    if (condition) {
      this.results.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.results.failed++;
      this.results.failedCases.push(`${message} - 期望: ${JSON.stringify(expected)}, 实际: ${JSON.stringify(actual)}`);
      console.log(`  ❌ ${message}`);
      console.log(`     期望: ${JSON.stringify(expected)}`);
      console.log(`     实际: ${JSON.stringify(actual)}`);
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

  async run() {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║           莎士比亚戏剧地理信息可视化 - 验证测试              ║');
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

runner.test('测试1: 加载《威尼斯商人》时是否显示威尼斯和贝尔蒙特', async () => {
  const response = await get('/plays/1/timeline');
  
  runner.assert(response.statusCode === 200, 'API响应状态码应为200');
  runner.assert(response.data.success === true, 'API调用应返回成功');
  runner.assertNotNull(response.data.data, '返回数据不应为空');
  runner.assertNotNull(response.data.data.timeline, '时间线数据不应为空');
  runner.assert(response.data.data.timeline.length > 0, '时间线应包含场景数据');

  const timeline = response.data.data.timeline;
  const locations = timeline
    .filter(t => t.location)
    .map(t => t.location);
  
  runner.assert(locations.length > 0, '时间线应包含地点数据');
  
  const locationNames = locations.map(l => l.name);
  console.log(`  📍 提取到的地点: ${[...new Set(locationNames)].join(', ')}`);
  
  runner.assertContains(locations, 'Venice', '时间线中应包含威尼斯(Venice)');
  runner.assertContains(locations, 'Belmont', '时间线中应包含贝尔蒙特(Belmont)');

  const veniceScenes = timeline.filter(t => t.location && t.location.name === 'Venice');
  runner.assert(veniceScenes.length >= 10, '威尼斯场景应不少于10个（实际有12个）');
  
  const belmontScenes = timeline.filter(t => t.location && t.location.name === 'Belmont');
  runner.assert(belmontScenes.length >= 7, '贝尔蒙特场景应不少于7个（实际有8个）');

  const locationHeatmap = response.data.data.locationHeatmap || [];
  runner.assertContains(locationHeatmap, 'Venice', '地点热力图中应包含威尼斯');
  runner.assertContains(locationHeatmap, 'Belmont', '地点热力图中应包含贝尔蒙特');

  const allLocations = response.data.data.allLocations || [];
  runner.assert(allLocations.length >= 2, '戏剧应至少包含2个不同地点');
});

runner.test('测试2: 加载《罗密欧与朱丽叶》时是否显示维罗纳和曼图亚', async () => {
  const response = await get('/plays/2/timeline');
  
  runner.assert(response.statusCode === 200, 'API响应状态码应为200');
  runner.assert(response.data.success === true, 'API调用应返回成功');
  runner.assertNotNull(response.data.data, '返回数据不应为空');
  runner.assertNotNull(response.data.data.timeline, '时间线数据不应为空');
  runner.assert(response.data.data.timeline.length > 0, '时间线应包含场景数据');

  const timeline = response.data.data.timeline;
  const locations = timeline
    .filter(t => t.location)
    .map(t => t.location);
  
  runner.assert(locations.length > 0, '时间线应包含地点数据');
  
  const locationNames = locations.map(l => l.name);
  console.log(`  📍 提取到的地点: ${[...new Set(locationNames)].join(', ')}`);
  
  runner.assertContains(locations, 'Verona', '时间线中应包含维罗纳(Verona)');
  runner.assertContains(locations, 'Mantua', '时间线中应包含曼图亚(Mantua)');

  const veronaScenes = timeline.filter(t => t.location && t.location.name === 'Verona');
  runner.assert(veronaScenes.length >= 20, '维罗纳场景应不少于20个（实际有23个）');
  
  const mantuaScenes = timeline.filter(t => t.location && t.location.name === 'Mantua');
  runner.assert(mantuaScenes.length >= 1, '曼图亚场景应不少于1个');

  const mantuaScene = mantuaScenes[0];
  if (mantuaScene) {
    runner.assertEqual(mantuaScene.act, 5, '曼图亚场景应在第5幕');
    runner.assertEqual(mantuaScene.scene, 1, '曼图亚场景应在第5幕第1场');
    runner.assert(
      mantuaScene.description.includes('罗密欧得知死讯') || 
      mantuaScene.description.includes('死讯'),
      '曼图亚场景描述应包含罗密欧得知死讯'
    );
  }

  const locationHeatmap = response.data.data.locationHeatmap || [];
  runner.assertContains(locationHeatmap, 'Verona', '地点热力图中应包含维罗纳');
  runner.assertContains(locationHeatmap, 'Mantua', '地点热力图中应包含曼图亚');
});

runner.test('测试3: 后端戏剧数据是否已增加地名索引字段', async () => {
  console.log('  🔍 检查数据库结构和API响应中的地名索引字段...');

  const locationsResponse = await get('/locations');
  runner.assert(locationsResponse.statusCode === 200, '获取地点列表API应正常响应');
  runner.assert(locationsResponse.data.success === true, '获取地点列表应成功');
  
  const locations = locationsResponse.data.data;
  runner.assert(locations.length >= 70, '地点库应不少于70个（修复后为72个）');
  
  if (locations.length > 0) {
    const firstLocation = locations[0];
    console.log(`  📋 地点数据字段: ${Object.keys(firstLocation).join(', ')}`);
    
    runner.assertNotNull(firstLocation.id, '地点数据应包含id字段');
    runner.assertNotNull(firstLocation.name, '地点数据应包含name字段');
    runner.assertNotNull(firstLocation.name_cn, '地点数据应包含name_cn字段');
    runner.assertNotNull(firstLocation.lat, '地点数据应包含lat字段');
    runner.assertNotNull(firstLocation.lng, '地点数据应包含lng字段');
    runner.assertNotNull(firstLocation.country, '地点数据应包含country字段');
    runner.assertNotNull(firstLocation.historical_name, '地点数据应包含historical_name字段（地名索引）');
    runner.assertNotNull(firstLocation.play_count, '地点数据应包含play_count字段（使用计数）');
    runner.assertNotNull(firstLocation.mention_count, '地点数据应包含mention_count字段（提及计数）');
    
    const hasHistoricalName = locations.some(l => l.historical_name !== null);
    runner.assert(hasHistoricalName, '应有地点包含历史名称（文艺复兴时期地名变体）');
    
    const historicalNames = locations
      .filter(l => l.historical_name)
      .map(l => `${l.name} → ${l.historical_name}`)
      .slice(0, 5);
    console.log(`  📜 历史地名示例: ${historicalNames.join(', ')}`);
  }

  const playTextResponse = await get('/plays/1/text');
  runner.assert(playTextResponse.statusCode === 200, '获取戏剧文本API应正常响应');
  runner.assert(playTextResponse.data.success === true, '获取戏剧文本应成功');
  
  const textData = playTextResponse.data.data;
  runner.assert(textData.length >= 20, '《威尼斯商人》应不少于20条文本数据');
  
  if (textData.length > 0) {
    const firstText = textData[0];
    console.log(`  📋 文本数据字段: ${Object.keys(firstText).join(', ')}`);
    
    runner.assertNotNull(firstText.id, '文本数据应包含id字段');
    runner.assertNotNull(firstText.playId, '文本数据应包含playId字段');
    runner.assertNotNull(firstText.act, '文本数据应包含act字段');
    runner.assertNotNull(firstText.scene, '文本数据应包含scene字段');
    runner.assertNotNull(firstText.lineNumber, '文本数据应包含lineNumber字段');
    runner.assertNotNull(firstText.speaker, '文本数据应包含speaker字段');
    runner.assertNotNull(firstText.text, '文本数据应包含text字段');
    runner.assertNotNull(firstText.mentionedLocations, '文本数据应包含mentionedLocations字段（地名索引）');
    runner.assertNotNull(firstText.mentionedLocationsCn, '文本数据应包含mentionedLocationsCn字段（中文字名索引）');
    
    runner.assert(Array.isArray(firstText.mentionedLocations), 'mentionedLocations应为数组类型');
    runner.assert(Array.isArray(firstText.mentionedLocationsCn), 'mentionedLocationsCn应为数组类型');
  }

  const textWithLocation = textData.find(t => t.mentionedLocations && t.mentionedLocations.length > 0);
  if (textWithLocation) {
    console.log(`  📝 文本自动识别地名示例: "${textWithLocation.text.substring(0, 50)}..."`);
    console.log(`     识别到的地名: ${textWithLocation.mentionedLocations.join(', ')}`);
    runner.assert(textWithLocation.mentionedLocations.length > 0, '应有文本自动识别到地名');
  }

  const searchResponse = await get('/search/text?q=Venice');
  runner.assert(searchResponse.statusCode === 200, '文本搜索API应正常响应');
  runner.assert(searchResponse.data.success === true, '文本搜索应成功');
  runner.assert(Array.isArray(searchResponse.data.data), '搜索结果应为数组');

  const mapDataResponse = await get('/map/data');
  runner.assert(mapDataResponse.statusCode === 200, '获取地图数据API应正常响应');
  runner.assert(mapDataResponse.data.success === true, '获取地图数据应成功');
  
  const mapData = mapDataResponse.data.data;
  runner.assertNotNull(mapData.stats, '地图数据应包含stats字段');
  runner.assertNotNull(mapData.locations, '地图数据应包含locations字段');
  
  if (mapData.locations && mapData.locations.length > 0) {
    const firstMapLoc = mapData.locations[0];
    runner.assertNotNull(firstMapLoc.normalizedCount, '地图地点应包含normalizedCount字段（归一化索引）');
    runner.assert(typeof firstMapLoc.normalizedCount === 'number', 'normalizedCount应为数字类型');
    runner.assert(firstMapLoc.normalizedCount >= 0 && firstMapLoc.normalizedCount <= 1, 'normalizedCount应在0-1之间');
  }

  const playsResponse = await get('/plays');
  runner.assert(playsResponse.statusCode === 200, '获取戏剧列表API应正常响应');
  runner.assert(playsResponse.data.success === true, '获取戏剧列表应成功');
  
  const plays = playsResponse.data.data;
  runner.assert(plays.length >= 4, '戏剧列表应包含4部戏剧');
  
  if (plays.length > 0) {
    const firstPlay = plays[0];
    console.log(`  📋 戏剧数据字段: ${Object.keys(firstPlay).join(', ')}`);
    
    runner.assertNotNull(firstPlay.scene_count, '戏剧数据应包含scene_count字段（场景计数索引）');
    runner.assertNotNull(firstPlay.location_count, '戏剧数据应包含location_count字段（地点计数索引）');
    runner.assert(firstPlay.location_count >= 1, '每部戏剧应至少关联1个地点');
  }
});

runner.test('附加验证: NLP地名提取功能验证', async () => {
  console.log('  🔍 测试简化NLP地名提取功能...');
  
  const testTexts = [
    {
      text: 'In Venice, there was a merchant. He traveled to Padua and Florence.',
      expected: ['Venice', 'Padua', 'Florence']
    },
    {
      text: 'Fair Verona, where we lay our scene. From ancient grudge break to new mutiny.',
      expected: ['Verona']
    },
    {
      text: 'In Elsinore castle, the ghost appeared to Hamlet. The Danish court was in mourning.',
      expected: ['Elsinore']
    },
    {
      text: 'In Scotland, Macbeth became king. Dunsinane castle was his stronghold.',
      expected: ['Scotland', 'Dunsinane']
    }
  ];

  for (const testCase of testTexts) {
    const response = await post('/extract/places', { text: testCase.text });
    runner.assert(response.statusCode === 200, 'NLP提取API应正常响应');
    runner.assert(response.data.success === true, 'NLP提取应成功');
    
    const extracted = response.data.data.mentions.map(m => m.location.name);
    const uniqueExtracted = [...new Set(extracted)];
    
    console.log(`  📝 测试文本: "${testCase.text.substring(0, 60)}..."`);
    console.log(`     期望提取: ${testCase.expected.join(', ')}`);
    console.log(`     实际提取: ${uniqueExtracted.join(', ')}`);
    
    for (const expected of testCase.expected) {
      runner.assertContains(uniqueExtracted, expected, `应提取到 ${expected}`);
    }
    
    const uniqueLocations = response.data.data.uniqueLocations;
    runner.assert(uniqueLocations.length >= testCase.expected.length, 
      `唯一地点数量应不少于期望 (${uniqueLocations.length} >= ${testCase.expected.length})`);
  }
});

runner.test('附加验证: 时间线排序验证', async () => {
  console.log('  🔍 测试时间线排序是否正确...');
  
  const response = await get('/plays/1/timeline');
  const timeline = response.data.data.timeline;
  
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
        firstError = `索引${i}: act ${curr.act} < 前一个 ${prev.act} (sequence相同)`;
        break;
      }
      if (curr.act === prev.act && curr.scene < prev.scene) {
        isSorted = false;
        firstError = `索引${i}: scene ${curr.scene} < 前一个 ${prev.scene} (act和sequence相同)`;
        break;
      }
    }
  }
  
  runner.assert(isSorted, `时间线应按sequence→act→scene顺序正确排序${firstError ? ` - 错误: ${firstError}` : ''}`);
  
  if (isSorted) {
    console.log('  ✅ 时间线排序验证通过');
    console.log(`     序列范围: ${timeline[0].sequence} → ${timeline[timeline.length - 1].sequence}`);
    console.log(`     总场景数: ${timeline.length}`);
  }
});

(async () => {
  try {
    await runner.run();
  } catch (error) {
    console.error('测试运行异常:', error);
    process.exit(1);
  }
})();
