const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'shakespeare.db');

if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('已删除旧数据库');
}

const db = new sqlite3.Database(dbPath);

const playsData = [
  {
    title: 'The Merchant of Venice',
    title_cn: '威尼斯商人',
    year: 1596,
    genre: 'Comedy',
    description: '一位威尼斯商人向一位犹太放债人借钱，以帮助他的朋友追求一位富有的女继承人。'
  },
  {
    title: 'Romeo and Juliet',
    title_cn: '罗密欧与朱丽叶',
    year: 1597,
    genre: 'Tragedy',
    description: '两个世仇家族的青年男女秘密相爱，最终以悲剧收场。'
  },
  {
    title: 'Hamlet',
    title_cn: '哈姆雷特',
    year: 1600,
    genre: 'Tragedy',
    description: '丹麦王子哈姆雷特为父报仇的故事。'
  },
  {
    title: 'Macbeth',
    title_cn: '麦克白',
    year: 1606,
    genre: 'Tragedy',
    description: '一位苏格兰将军受到女巫预言的蛊惑，弑君篡位并走向毁灭。'
  },
  {
    title: 'Othello',
    title_cn: '奥赛罗',
    year: 1604,
    genre: 'Tragedy',
    description: '威尼斯摩尔人将军奥赛罗受伊阿古蛊惑，因嫉妒杀死爱妻后自尽。'
  },
  {
    title: 'King Lear',
    title_cn: '李尔王',
    year: 1605,
    genre: 'Tragedy',
    description: '不列颠国王李尔分封国土后被女儿遗弃，在暴风雨中疯癫流浪。'
  },
  {
    title: 'The Tempest',
    title_cn: '暴风雨',
    year: 1611,
    genre: 'Romance',
    description: '米兰公爵普洛斯彼罗被放逐到荒岛，以魔法制造暴风雨复仇并宽恕仇敌。'
  },
  {
    title: 'A Midsummer Night\'s Dream',
    title_cn: '仲夏夜之梦',
    year: 1595,
    genre: 'Comedy',
    description: '四对恋人在雅典森林中经历精灵的魔法干预，最终有情人终成眷属。'
  },
  {
    title: 'Twelfth Night',
    title_cn: '第十二夜',
    year: 1601,
    genre: 'Comedy',
    description: '双胞胎兄妹海难后在伊利里亚各自遭遇爱情与身份错位之趣事。'
  },
  {
    title: 'As You Like It',
    title_cn: '皆大欢喜',
    year: 1599,
    genre: 'Comedy',
    description: '公爵之女罗莎琳被放逐后在阿尔登森林中与爱人重逢的浪漫喜剧。'
  }
];

const locationsData = [
  { name: 'Venice', name_cn: '威尼斯', lat: 45.4408, lng: 12.3155, country: 'Italy', historical_name: 'Venetia' },
  { name: 'Belmont', name_cn: '贝尔蒙特', lat: 45.4372, lng: 11.8785, country: 'Italy', historical_name: null },
  { name: 'Padua', name_cn: '帕多瓦', lat: 45.4064, lng: 11.8768, country: 'Italy', historical_name: 'Patavium' },
  { name: 'Verona', name_cn: '维罗纳', lat: 45.4384, lng: 10.9917, country: 'Italy', historical_name: 'Verona' },
  { name: 'Mantua', name_cn: '曼图亚', lat: 45.1562, lng: 10.7931, country: 'Italy', historical_name: 'Mantova' },
  { name: 'Rome', name_cn: '罗马', lat: 41.9028, lng: 12.4964, country: 'Italy', historical_name: 'Roma' },
  { name: 'Florence', name_cn: '佛罗伦萨', lat: 43.7696, lng: 11.2558, country: 'Italy', historical_name: 'Florentia' },
  { name: 'Naples', name_cn: '那不勒斯', lat: 40.8518, lng: 14.2681, country: 'Italy', historical_name: 'Neapolis' },
  { name: 'Milan', name_cn: '米兰', lat: 45.4642, lng: 9.1900, country: 'Italy', historical_name: 'Mediolanum' },
  { name: 'Elsinore', name_cn: '埃尔西诺', lat: 56.0398, lng: 12.5908, country: 'Denmark', historical_name: 'Helsingør' },
  { name: 'Copenhagen', name_cn: '哥本哈根', lat: 55.6761, lng: 12.5683, country: 'Denmark', historical_name: null },
  { name: 'Inverness', name_cn: '因弗内斯', lat: 57.4778, lng: -4.2247, country: 'Scotland', historical_name: null },
  { name: 'Dunsinane', name_cn: '邓西嫩', lat: 56.2833, lng: -3.2167, country: 'Scotland', historical_name: null },
  { name: 'Birnam', name_cn: '比尔南', lat: 56.3000, lng: -3.3500, country: 'Scotland', historical_name: null },
  { name: 'Edinburgh', name_cn: '爱丁堡', lat: 55.9533, lng: -3.1883, country: 'Scotland', historical_name: 'Dunedin' },
  { name: 'Scotland', name_cn: '苏格兰', lat: 56.4907, lng: -4.2026, country: 'Scotland', historical_name: 'Alba' },
  { name: 'London', name_cn: '伦敦', lat: 51.5074, lng: -0.1278, country: 'England', historical_name: 'Londinium' },
  { name: 'Paris', name_cn: '巴黎', lat: 48.8566, lng: 2.3522, country: 'France', historical_name: 'Lutetia' },
  { name: 'Vienna', name_cn: '维也纳', lat: 48.2082, lng: 16.3738, country: 'Austria', historical_name: 'Vindobona' },
  { name: 'Athens', name_cn: '雅典', lat: 37.9838, lng: 23.7275, country: 'Greece', historical_name: 'Athenae' },
  { name: 'Alexandria', name_cn: '亚历山大', lat: 31.2001, lng: 29.9187, country: 'Egypt', historical_name: 'Alexandreia' },
  { name: 'Genoa', name_cn: '热那亚', lat: 44.4072, lng: 8.9339, country: 'Italy', historical_name: 'Genua' },
  { name: 'Pisa', name_cn: '比萨', lat: 43.7228, lng: 10.4017, country: 'Italy', historical_name: 'Pisae' },
  { name: 'Siena', name_cn: '锡耶纳', lat: 43.3187, lng: 11.3307, country: 'Italy', historical_name: 'Sena' },
  { name: 'Bologna', name_cn: '博洛尼亚', lat: 44.4949, lng: 11.3426, country: 'Italy', historical_name: 'Bononia' },
  { name: 'Ferrara', name_cn: '费拉拉', lat: 44.8354, lng: 11.6193, country: 'Italy', historical_name: 'Ferraria' },
  { name: 'Ravenna', name_cn: '拉文纳', lat: 44.4185, lng: 12.1963, country: 'Italy', historical_name: 'Ravenna' },
  { name: 'Lucca', name_cn: '卢卡', lat: 43.8443, lng: 10.5033, country: 'Italy', historical_name: 'Luca' },
  { name: 'Arezzo', name_cn: '阿雷佐', lat: 43.4631, lng: 11.8780, country: 'Italy', historical_name: 'Arretium' },
  { name: 'Modena', name_cn: '摩德纳', lat: 44.6471, lng: 10.9252, country: 'Italy', historical_name: 'Mutina' },
  { name: 'Parma', name_cn: '帕尔马', lat: 44.8015, lng: 10.3280, country: 'Italy', historical_name: 'Parma' },
  { name: 'Pavia', name_cn: '帕维亚', lat: 45.1851, lng: 9.1552, country: 'Italy', historical_name: 'Ticinum' },
  { name: 'Turin', name_cn: '都灵', lat: 45.0703, lng: 7.6869, country: 'Italy', historical_name: 'Taurinum' },
  { name: 'Bergamo', name_cn: '贝加莫', lat: 45.6982, lng: 9.6773, country: 'Italy', historical_name: 'Bergomum' },
  { name: 'Brescia', name_cn: '布雷西亚', lat: 45.5416, lng: 10.2119, country: 'Italy', historical_name: 'Brixia' },
  { name: 'Troy', name_cn: '特洛伊', lat: 39.9566, lng: 26.2439, country: 'Turkey', historical_name: 'Ilium' },
  { name: 'Cyprus', name_cn: '塞浦路斯', lat: 35.1264, lng: 33.4299, country: 'Cyprus', historical_name: 'Kypros' },
  { name: 'Rhodes', name_cn: '罗得岛', lat: 36.1957, lng: 27.9355, country: 'Greece', historical_name: 'Rhodus' },
  { name: 'Crete', name_cn: '克里特', lat: 35.2401, lng: 24.8093, country: 'Greece', historical_name: 'Candia' },
  { name: 'Sicily', name_cn: '西西里', lat: 37.5990, lng: 14.0154, country: 'Italy', historical_name: 'Sicilia' },
  { name: 'Sardinia', name_cn: '撒丁岛', lat: 40.1209, lng: 9.0129, country: 'Italy', historical_name: 'Sardinia' },
  { name: 'Corsica', name_cn: '科西嘉', lat: 42.1507, lng: 9.0498, country: 'France', historical_name: 'Corsica' },
  { name: 'Barcelona', name_cn: '巴塞罗那', lat: 41.3851, lng: 2.1734, country: 'Spain', historical_name: 'Barcino' },
  { name: 'Seville', name_cn: '塞维利亚', lat: 37.3886, lng: -5.9823, country: 'Spain', historical_name: 'Hispalis' },
  { name: 'Granada', name_cn: '格拉纳达', lat: 37.1773, lng: -3.5986, country: 'Spain', historical_name: 'Garnata' },
  { name: 'Lisbon', name_cn: '里斯本', lat: 38.7223, lng: -9.1393, country: 'Portugal', historical_name: 'Olisipo' },
  { name: 'Antwerp', name_cn: '安特卫普', lat: 51.2194, lng: 4.4025, country: 'Belgium', historical_name: 'Antverpia' },
  { name: 'Ghent', name_cn: '根特', lat: 51.0543, lng: 3.7174, country: 'Belgium', historical_name: 'Gandavum' },
  { name: 'Brussels', name_cn: '布鲁塞尔', lat: 50.8503, lng: 4.3517, country: 'Belgium', historical_name: 'Bruxelles' },
  { name: 'Amsterdam', name_cn: '阿姆斯特丹', lat: 52.3676, lng: 4.9041, country: 'Netherlands', historical_name: 'Amstelredam' },
  { name: 'Hamburg', name_cn: '汉堡', lat: 53.5511, lng: 9.9937, country: 'Germany', historical_name: 'Hammaburg' },
  { name: 'Cologne', name_cn: '科隆', lat: 50.9375, lng: 6.9603, country: 'Germany', historical_name: 'Colonia' },
  { name: 'Augsburg', name_cn: '奥格斯堡', lat: 48.3705, lng: 10.8974, country: 'Germany', historical_name: 'Augusta' },
  { name: 'Nuremberg', name_cn: '纽伦堡', lat: 49.4521, lng: 11.0767, country: 'Germany', historical_name: 'Nuremberga' },
  { name: 'Frankfurt', name_cn: '法兰克福', lat: 50.1109, lng: 8.6821, country: 'Germany', historical_name: 'Franconofurd' },
  { name: 'Dresden', name_cn: '德累斯顿', lat: 51.0504, lng: 13.7373, country: 'Germany', historical_name: 'Dresdene' },
  { name: 'Leipzig', name_cn: '莱比锡', lat: 51.3397, lng: 12.3731, country: 'Germany', historical_name: 'Lipsk' },
  { name: 'Prague', name_cn: '布拉格', lat: 50.0755, lng: 14.4378, country: 'Czech Republic', historical_name: 'Praga' },
  { name: 'Krakow', name_cn: '克拉科夫', lat: 50.0647, lng: 19.9450, country: 'Poland', historical_name: 'Cracovia' },
  { name: 'Warsaw', name_cn: '华沙', lat: 52.2297, lng: 21.0122, country: 'Poland', historical_name: 'Varsovia' },
  { name: 'Budapest', name_cn: '布达佩斯', lat: 47.4979, lng: 19.0402, country: 'Hungary', historical_name: 'Pest' },
  { name: 'Venice Republic', name_cn: '威尼斯共和国', lat: 45.4408, lng: 12.3155, country: 'Italy', historical_name: 'Serenissima' },
  { name: 'Othello', name_cn: '奥赛罗', lat: 35.1264, lng: 33.4299, country: 'Cyprus', historical_name: null },
  { name: 'Messina', name_cn: '墨西拿', lat: 38.1936, lng: 15.5556, country: 'Italy', historical_name: 'Messana' },
  { name: 'Navarre', name_cn: '纳瓦拉', lat: 42.6954, lng: -1.6761, country: 'Spain', historical_name: 'Navarra' },
  { name: 'Roussillon', name_cn: '鲁西永', lat: 42.6874, lng: 2.8948, country: 'France', historical_name: 'Ruscinium' },
  { name: 'Bohemia', name_cn: '波西米亚', lat: 50.0875, lng: 14.4213, country: 'Czech Republic', historical_name: 'Boiohaemum' },
  { name: 'Illyria', name_cn: '伊利里亚', lat: 43.5081, lng: 16.4402, country: 'Croatia', historical_name: 'Illyricum' },
  { name: 'Ephesus', name_cn: '以弗所', lat: 37.9498, lng: 27.3639, country: 'Turkey', historical_name: 'Ephesos' },
  { name: 'Antioch', name_cn: '安条克', lat: 36.2013, lng: 36.1617, country: 'Turkey', historical_name: 'Antiochia' },
  { name: 'Smyrna', name_cn: '士麦那', lat: 38.4237, lng: 27.1428, country: 'Turkey', historical_name: 'Smyrna' },
  { name: 'Tarsus', name_cn: '大数', lat: 36.9176, lng: 34.8954, country: 'Turkey', historical_name: 'Tarsos' },
  { name: 'Dover', name_cn: '多佛', lat: 51.1279, lng: 1.3134, country: 'England', historical_name: 'Dubris' },
  { name: 'Windsor', name_cn: '温莎', lat: 51.4835, lng: -0.6070, country: 'England', historical_name: 'Windsora' },
  { name: 'Gloucester', name_cn: '格洛斯特', lat: 51.8620, lng: -2.2385, country: 'England', historical_name: 'Glevum' },
  { name: 'Cornwall', name_cn: '康沃尔', lat: 50.3665, lng: -4.9738, country: 'England', historical_name: 'Cornubia' },
  { name: 'Ardennes', name_cn: '阿尔登', lat: 49.7250, lng: 4.6600, country: 'France', historical_name: 'Arduenna' },
  { name: 'Milan', name_cn: '米兰', lat: 45.4642, lng: 9.1900, country: 'Italy', historical_name: 'Mediolanum' },
  { name: 'Prospero\'s Island', name_cn: '普洛斯彼罗之岛', lat: 36.4000, lng: 25.4000, country: 'Greece', historical_name: null },
  { name: 'Syracuse', name_cn: '叙拉古', lat: 37.0755, lng: 15.2866, country: 'Italy', historical_name: 'Syracusae' }
];

const merchantScenes = [
  { act: 1, scene: 1, location: 'Venice', description: '威尼斯街道，安东尼奥与朋友交谈', sequence: 1 },
  { act: 1, scene: 2, location: 'Belmont', description: '贝尔蒙特，鲍西娅的宅邸', sequence: 2 },
  { act: 1, scene: 3, location: 'Venice', description: '威尼斯，夏洛克与安东尼奥签订契约', sequence: 3 },
  { act: 2, scene: 1, location: 'Belmont', description: '贝尔蒙特，鲍西娅与追求者', sequence: 4 },
  { act: 2, scene: 2, location: 'Venice', description: '威尼斯，罗兰佐与杰西卡计划私奔', sequence: 5 },
  { act: 2, scene: 3, location: 'Venice', description: '夏洛克的家', sequence: 6 },
  { act: 2, scene: 4, location: 'Venice', description: '威尼斯街道，罗兰佐准备私奔', sequence: 7 },
  { act: 2, scene: 5, location: 'Venice', description: '夏洛克发现女儿逃走', sequence: 8 },
  { act: 2, scene: 6, location: 'Venice', description: '杰西卡与罗兰佐私奔', sequence: 9 },
  { act: 2, scene: 7, location: 'Belmont', description: '鲍西娅挑选丈夫', sequence: 10 },
  { act: 2, scene: 8, location: 'Venice', description: '威尼斯，安东尼奥的商船失事', sequence: 11 },
  { act: 2, scene: 9, location: 'Belmont', description: '摩洛哥亲王选择金匣', sequence: 12 },
  { act: 3, scene: 1, location: 'Venice', description: '威尼斯，夏洛克得知女儿挥霍财产', sequence: 13 },
  { act: 3, scene: 2, location: 'Belmont', description: '巴萨尼奥选择铅匣', sequence: 14 },
  { act: 3, scene: 3, location: 'Venice', description: '监狱，安东尼奥与夏洛克对质', sequence: 15 },
  { act: 3, scene: 4, location: 'Belmont', description: '鲍西娅决定前往威尼斯', sequence: 16 },
  { act: 3, scene: 5, location: 'Belmont', description: '罗兰佐与杰西卡的对话', sequence: 17 },
  { act: 4, scene: 1, location: 'Venice', description: '法庭审判，一磅肉的契约', sequence: 18 },
  { act: 4, scene: 2, location: 'Venice', description: '鲍西娅与尼莉莎索要戒指', sequence: 19 },
  { act: 5, scene: 1, location: 'Belmont', description: '贝尔蒙特，故事结局', sequence: 20 }
];

const romeoScenes = [
  { act: 1, scene: 1, location: 'Verona', description: '维罗纳广场，凯普莱特与蒙太古家族斗殴', sequence: 1 },
  { act: 1, scene: 2, location: 'Verona', description: '帕里斯向凯普莱特提亲', sequence: 2 },
  { act: 1, scene: 3, location: 'Verona', description: '凯普莱特家中，朱丽叶与乳媪', sequence: 3 },
  { act: 1, scene: 4, location: 'Verona', description: '罗密欧与朋友前往假面舞会', sequence: 4 },
  { act: 1, scene: 5, location: 'Verona', description: '假面舞会，罗密欧与朱丽叶相遇', sequence: 5 },
  { act: 2, scene: 1, location: 'Verona', description: '花园墙外，罗密欧潜入', sequence: 6 },
  { act: 2, scene: 2, location: 'Verona', description: '阳台告白', sequence: 7 },
  { act: 2, scene: 3, location: 'Verona', description: '劳伦斯神父的修道院', sequence: 8 },
  { act: 2, scene: 4, location: 'Verona', description: '街道，乳媪与罗密欧商议', sequence: 9 },
  { act: 2, scene: 5, location: 'Verona', description: '凯普莱特家，乳媪带回消息', sequence: 10 },
  { act: 2, scene: 6, location: 'Verona', description: '修道院，秘密婚礼', sequence: 11 },
  { act: 3, scene: 1, location: 'Verona', description: '街头决斗，提伯尔特杀死茂丘西奥', sequence: 12 },
  { act: 3, scene: 2, location: 'Verona', description: '朱丽叶得知罗密欧被放逐', sequence: 13 },
  { act: 3, scene: 3, location: 'Verona', description: '修道院，罗密欧悲痛欲绝', sequence: 14 },
  { act: 3, scene: 4, location: 'Verona', description: '凯普莱特答应帕里斯的求婚', sequence: 15 },
  { act: 3, scene: 5, location: 'Verona', description: '新婚离别，罗密欧逃往曼图亚', sequence: 16 },
  { act: 4, scene: 1, location: 'Verona', description: '劳伦斯神父给朱丽叶假死药', sequence: 17 },
  { act: 4, scene: 2, location: 'Verona', description: '凯普莱特家准备婚礼', sequence: 18 },
  { act: 4, scene: 3, location: 'Verona', description: '朱丽叶服下假死药', sequence: 19 },
  { act: 4, scene: 4, location: 'Verona', description: '婚礼日发现朱丽叶死亡', sequence: 20 },
  { act: 4, scene: 5, location: 'Verona', description: '朱丽叶被送往家族墓穴', sequence: 21 },
  { act: 5, scene: 1, location: 'Mantua', description: '曼图亚，罗密欧得知死讯', sequence: 22 },
  { act: 5, scene: 2, location: 'Verona', description: '神父送信失败', sequence: 23 },
  { act: 5, scene: 3, location: 'Verona', description: '墓穴悲剧，双双殉情', sequence: 24 }
];

const hamletScenes = [
  { act: 1, scene: 1, location: 'Elsinore', description: '艾尔西诺城堡露台，鬼魂出现', sequence: 1 },
  { act: 1, scene: 2, location: 'Elsinore', description: '城堡大厅，克劳狄斯登基', sequence: 2 },
  { act: 1, scene: 3, location: 'Elsinore', description: '波洛涅斯家中，莱尔提斯告别奥菲利娅', sequence: 3 },
  { act: 1, scene: 4, location: 'Elsinore', description: '露台，哈姆雷特见到鬼魂', sequence: 4 },
  { act: 1, scene: 5, location: 'Elsinore', description: '鬼魂揭示谋杀真相', sequence: 5 },
  { act: 2, scene: 1, location: 'Elsinore', description: '波洛涅斯派雷奈尔多监视莱尔提斯', sequence: 6 },
  { act: 2, scene: 2, location: 'Elsinore', description: '城堡，哈姆雷特装疯', sequence: 7 },
  { act: 3, scene: 1, location: 'Elsinore', description: '奥菲利娅试探哈姆雷特', sequence: 8 },
  { act: 3, scene: 2, location: 'Elsinore', description: '戏中戏，国王反应证实罪行', sequence: 9 },
  { act: 3, scene: 3, location: 'Elsinore', description: '国王祷告，哈姆雷特错失良机', sequence: 10 },
  { act: 3, scene: 4, location: 'Elsinore', description: '王后寝宫，误杀波洛涅斯', sequence: 11 },
  { act: 4, scene: 1, location: 'Elsinore', description: '国王决定放逐哈姆雷特', sequence: 12 },
  { act: 4, scene: 2, location: 'Elsinore', description: '哈姆雷特被押送', sequence: 13 },
  { act: 4, scene: 3, location: 'Elsinore', description: '哈姆雷特前往英国', sequence: 14 },
  { act: 4, scene: 4, location: 'Elsinore', description: '哈姆雷特遇见挪威军队', sequence: 15 },
  { act: 4, scene: 5, location: 'Elsinore', description: '奥菲利娅发疯', sequence: 16 },
  { act: 4, scene: 6, location: 'Elsinore', description: '哈姆雷特来信将返回', sequence: 17 },
  { act: 4, scene: 7, location: 'Elsinore', description: '国王与莱尔提斯密谋', sequence: 18 },
  { act: 5, scene: 1, location: 'Elsinore', description: '墓地，哈姆雷特发现奥菲利娅之死', sequence: 19 },
  { act: 5, scene: 2, location: 'Elsinore', description: '比剑决斗，全员死亡', sequence: 20 }
];

const macbethScenes = [
  { act: 1, scene: 1, location: 'Scotland', description: '荒原，女巫预言', sequence: 1 },
  { act: 1, scene: 2, location: 'Edinburgh', description: '军营，麦克白立功', sequence: 2 },
  { act: 1, scene: 3, location: 'Inverness', description: '荒原，麦克白遇见女巫', sequence: 3 },
  { act: 1, scene: 4, location: 'Edinburgh', description: '王宫，邓肯宣布立储', sequence: 4 },
  { act: 1, scene: 5, location: 'Inverness', description: '麦克白城堡，夫人读信', sequence: 5 },
  { act: 1, scene: 6, location: 'Inverness', description: '邓肯驾临城堡', sequence: 6 },
  { act: 1, scene: 7, location: 'Inverness', description: '麦克白决定弑君', sequence: 7 },
  { act: 2, scene: 1, location: 'Inverness', description: '班柯遇见麦克白', sequence: 8 },
  { act: 2, scene: 2, location: 'Inverness', description: '谋杀邓肯', sequence: 9 },
  { act: 2, scene: 3, location: 'Inverness', description: '发现尸体，国王被弑', sequence: 10 },
  { act: 2, scene: 4, location: 'Inverness', description: '麦克白前往斯昆加冕', sequence: 11 },
  { act: 3, scene: 1, location: 'Edinburgh', description: '王宫，班柯怀疑麦克白', sequence: 12 },
  { act: 3, scene: 2, location: 'Edinburgh', description: '麦克白不安，计划杀害班柯', sequence: 13 },
  { act: 3, scene: 3, location: 'Edinburgh', description: '班柯遇刺，弗里恩斯逃脱', sequence: 14 },
  { act: 3, scene: 4, location: 'Edinburgh', description: '宴会，麦克白见班柯鬼魂', sequence: 15 },
  { act: 3, scene: 5, location: 'Scotland', description: '女巫再次出现', sequence: 16 },
  { act: 3, scene: 6, location: 'Edinburgh', description: '苏格兰贵族议论麦克白', sequence: 17 },
  { act: 4, scene: 1, location: 'Birnam', description: '山洞，女巫的三个新预言', sequence: 18 },
  { act: 4, scene: 2, location: 'Edinburgh', description: '麦克德夫家被屠杀', sequence: 19 },
  { act: 4, scene: 3, location: 'Edinburgh', description: '英格兰，麦克德夫与马尔康结盟', sequence: 20 },
  { act: 5, scene: 1, location: 'Dunsinane', description: '邓西嫩城堡，麦克白夫人梦游', sequence: 21 },
  { act: 5, scene: 2, location: 'Dunsinane', description: '英格兰军队逼近', sequence: 22 },
  { act: 5, scene: 3, location: 'Dunsinane', description: '麦克白得知夫人死讯', sequence: 23 },
  { act: 5, scene: 4, location: 'Birnam', description: '军队砍伐树木伪装', sequence: 24 },
  { act: 5, scene: 5, location: 'Dunsinane', description: '麦克白的最后独白', sequence: 25 },
  { act: 5, scene: 6, location: 'Dunsinane', description: '战斗开始', sequence: 26 },
  { act: 5, scene: 7, location: 'Dunsinane', description: '麦克白与麦克德夫决斗', sequence: 27 },
  { act: 5, scene: 8, location: 'Dunsinane', description: '麦克白被杀，马尔康继位', sequence: 28 }
];

const othelloScenes = [
  { act: 1, scene: 1, location: 'Venice', description: '威尼斯街道，伊阿古向罗德利哥抱怨奥赛罗', sequence: 1 },
  { act: 1, scene: 2, location: 'Venice', description: '奥赛罗被传唤到元老院', sequence: 2 },
  { act: 1, scene: 3, location: 'Venice', description: '元老院，奥赛罗获派塞浦路斯', sequence: 3 },
  { act: 2, scene: 1, location: 'Cyprus', description: '塞浦路斯港口，暴风雨中抵达', sequence: 4 },
  { act: 2, scene: 2, location: 'Cyprus', description: '塞浦路斯庆祝胜利', sequence: 5 },
  { act: 2, scene: 3, location: 'Cyprus', description: '卡西奥醉酒闹事被革职', sequence: 6 },
  { act: 3, scene: 1, location: 'Cyprus', description: '伊阿古安排卡西奥求苔丝德蒙娜', sequence: 7 },
  { act: 3, scene: 2, location: 'Cyprus', description: '奥赛罗巡视城防', sequence: 8 },
  { act: 3, scene: 3, location: 'Cyprus', description: '花园，伊阿古种下嫉妒种子', sequence: 9 },
  { act: 3, scene: 4, location: 'Cyprus', description: '苔丝德蒙娜的手帕丢失', sequence: 10 },
  { act: 4, scene: 1, location: 'Cyprus', description: '伊阿古设局令奥赛罗确信妻子不忠', sequence: 11 },
  { act: 4, scene: 2, location: 'Cyprus', description: '奥赛罗审问妻子', sequence: 12 },
  { act: 4, scene: 3, location: 'Cyprus', description: '苔丝德蒙娜准备就寝', sequence: 13 },
  { act: 5, scene: 1, location: 'Cyprus', description: '伊阿古刺伤卡西奥', sequence: 14 },
  { act: 5, scene: 2, location: 'Cyprus', description: '奥赛罗杀死苔丝德蒙娜后自尽', sequence: 15 }
];

const learScenes = [
  { act: 1, scene: 1, location: 'London', description: '李尔王分封国土', sequence: 1 },
  { act: 1, scene: 2, location: 'Gloucester', description: '爱德蒙策划陷害哥哥', sequence: 2 },
  { act: 1, scene: 3, location: 'London', description: '贡纳莉苛待李尔王', sequence: 3 },
  { act: 1, scene: 4, location: 'London', description: '李尔王与贡纳莉争吵后出走', sequence: 4 },
  { act: 1, scene: 5, location: 'London', description: '李尔王派信给里根', sequence: 5 },
  { act: 2, scene: 1, location: 'Gloucester', description: '爱德蒙设计陷害爱德加', sequence: 6 },
  { act: 2, scene: 2, location: 'Gloucester', description: '肯特与奥斯华德冲突', sequence: 7 },
  { act: 2, scene: 3, location: 'Gloucester', description: '爱德加逃亡荒野', sequence: 8 },
  { act: 2, scene: 4, location: 'Gloucester', description: '李尔王被两女儿驱逐', sequence: 9 },
  { act: 3, scene: 1, location: 'Gloucester', description: '荒原暴风雨，肯特寻找李尔', sequence: 10 },
  { act: 3, scene: 2, location: 'Gloucester', description: '暴风雨中李尔咒骂女儿', sequence: 11 },
  { act: 3, scene: 3, location: 'Gloucester', description: '格洛斯特决定帮助李尔', sequence: 12 },
  { act: 3, scene: 4, location: 'Gloucester', description: '茅屋前李尔遇疯子爱德加', sequence: 13 },
  { act: 3, scene: 5, location: 'Gloucester', description: '康沃尔得知格洛斯特帮助李尔', sequence: 14 },
  { act: 3, scene: 6, location: 'Gloucester', description: '茅屋中李尔审判女儿', sequence: 15 },
  { act: 3, scene: 7, location: 'Gloucester', description: '格洛斯特被挖去双眼', sequence: 16 },
  { act: 4, scene: 1, location: 'Gloucester', description: '瞎眼的格洛斯特遇爱德加', sequence: 17 },
  { act: 4, scene: 2, location: 'London', description: '贡纳莉与里根争夺爱德蒙', sequence: 18 },
  { act: 4, scene: 3, location: 'Dover', description: '考狄利娅率法军来援', sequence: 19 },
  { act: 4, scene: 4, location: 'Dover', description: '考狄利娅出兵', sequence: 20 },
  { act: 4, scene: 5, location: 'Gloucester', description: '里根与奥斯华德密谋', sequence: 21 },
  { act: 4, scene: 6, location: 'Dover', description: '格洛斯特跳崖被爱德加所救', sequence: 22 },
  { act: 4, scene: 7, location: 'Dover', description: '考狄利娅与李尔重逢', sequence: 23 },
  { act: 5, scene: 1, location: 'Dover', description: '两军对阵', sequence: 24 },
  { act: 5, scene: 2, location: 'Dover', description: '李尔与考狄利娅被俘', sequence: 25 },
  { act: 5, scene: 3, location: 'Dover', description: '考狄利娅被杀，李尔心碎而死', sequence: 26 }
];

const tempestScenes = [
  { act: 1, scene: 1, location: 'Prospero\'s Island', description: '海上暴风雨，船只遇险', sequence: 1 },
  { act: 1, scene: 2, location: 'Prospero\'s Island', description: '普洛斯彼罗向米兰达讲述往事', sequence: 2 },
  { act: 2, scene: 1, location: 'Prospero\'s Island', description: '岛上贵族商议，安东尼奥煽动叛变', sequence: 3 },
  { act: 2, scene: 2, location: 'Prospero\'s Island', description: '卡利班遇特林鸠罗和斯丹法诺', sequence: 4 },
  { act: 3, scene: 1, location: 'Prospero\'s Island', description: '米兰达与腓迪南相爱', sequence: 5 },
  { act: 3, scene: 2, location: 'Prospero\'s Island', description: '卡利班策划推翻普洛斯彼罗', sequence: 6 },
  { act: 3, scene: 3, location: 'Prospero\'s Island', description: '精灵设宴迷惑贵族', sequence: 7 },
  { act: 4, scene: 1, location: 'Prospero\'s Island', description: '米兰达与腓迪南的订婚典礼', sequence: 8 },
  { act: 5, scene: 1, location: 'Prospero\'s Island', description: '普洛斯彼罗宽恕仇敌，准备离开', sequence: 9 }
];

const midsummerScenes = [
  { act: 1, scene: 1, location: 'Athens', description: '雅典宫殿，赫米娅拒绝狄米特律斯', sequence: 1 },
  { act: 1, scene: 2, location: 'Athens', description: '手艺人排练戏剧', sequence: 2 },
  { act: 2, scene: 1, location: 'Athens', description: '森林中精灵世界登场', sequence: 3 },
  { act: 2, scene: 2, location: 'Athens', description: '帕克将花汁错滴拉山德眼上', sequence: 4 },
  { act: 3, scene: 1, location: 'Athens', description: '手艺人森林排练遭帕克恶作剧', sequence: 5 },
  { act: 3, scene: 2, location: 'Athens', description: '四位恋人争吵追逐', sequence: 6 },
  { act: 4, scene: 1, location: 'Athens', description: '恋人们在森林中安然入睡', sequence: 7 },
  { act: 4, scene: 2, location: 'Athens', description: '手艺人等待波顿归来', sequence: 8 },
  { act: 5, scene: 1, location: 'Athens', description: '雅典宫殿中三对新人成婚看戏', sequence: 9 }
];

const twelfthNightScenes = [
  { act: 1, scene: 1, location: 'Illyria', description: '奥西诺公爵苦恋奥丽维亚', sequence: 1 },
  { act: 1, scene: 2, location: 'Illyria', description: '薇奥拉海难后抵达伊利里亚', sequence: 2 },
  { act: 1, scene: 3, location: 'Illyria', description: '托比爵士与安德鲁爵士登场', sequence: 3 },
  { act: 1, scene: 4, location: 'Illyria', description: '薇奥拉化身西萨里奥侍奉公爵', sequence: 4 },
  { act: 1, scene: 5, location: 'Illyria', description: '西萨里奥拜访奥丽维亚', sequence: 5 },
  { act: 2, scene: 1, location: 'Illyria', description: '塞巴斯蒂安抵达伊利里亚', sequence: 6 },
  { act: 2, scene: 2, location: 'Illyria', description: '薇奥拉困惑于奥丽维亚的爱情', sequence: 7 },
  { act: 2, scene: 3, location: 'Illyria', description: '托比爵士夜宴喧闹', sequence: 8 },
  { act: 2, scene: 4, location: 'Illyria', description: '公爵与西萨里奥谈论爱情', sequence: 9 },
  { act: 2, scene: 5, location: 'Illyria', description: '玛尔沃利亚落陷阱信', sequence: 10 },
  { act: 3, scene: 1, location: 'Illyria', description: '奥丽维亚向西萨里奥示爱', sequence: 11 },
  { act: 3, scene: 2, location: 'Illyria', description: '托比爵士安排安德鲁决斗', sequence: 12 },
  { act: 3, scene: 3, location: 'Illyria', description: '塞巴斯蒂安在伊利里亚街头', sequence: 13 },
  { act: 3, scene: 4, location: 'Illyria', description: '混乱的决斗与玛尔沃利亚出丑', sequence: 14 },
  { act: 4, scene: 1, location: 'Illyria', description: '塞巴斯蒂安被误认为西萨里奥', sequence: 15 },
  { act: 4, scene: 2, location: 'Illyria', description: '玛尔沃利亚被囚暗室', sequence: 16 },
  { act: 4, scene: 3, location: 'Illyria', description: '塞巴斯蒂安惊叹奥丽维亚的爱情', sequence: 17 },
  { act: 5, scene: 1, location: 'Illyria', description: '双胞胎相认，有情人终成眷属', sequence: 18 }
];

const asYouLikeItScenes = [
  { act: 1, scene: 1, location: 'Ardennes', description: '奥兰多与奥利弗争吵', sequence: 1 },
  { act: 1, scene: 2, location: 'Ardennes', description: '罗莎琳与奥兰多在角力中相识', sequence: 2 },
  { act: 1, scene: 3, location: 'Ardennes', description: '罗莎琳被放逐', sequence: 3 },
  { act: 2, scene: 1, location: 'Ardennes', description: '老公爵在森林中享受自然', sequence: 4 },
  { act: 2, scene: 2, location: 'Ardennes', description: '弗雷德里克公爵搜捕奥兰多', sequence: 5 },
  { act: 2, scene: 3, location: 'Ardennes', description: '奥兰多被忠仆亚当救走', sequence: 6 },
  { act: 2, scene: 4, location: 'Ardennes', description: '罗莎琳与西莉亚到达阿尔登森林', sequence: 7 },
  { act: 2, scene: 5, location: 'Ardennes', description: '牧羊人科林欢迎众人', sequence: 8 },
  { act: 2, scene: 6, location: 'Ardennes', description: '奥兰多与亚当在森林中饥饿', sequence: 9 },
  { act: 2, scene: 7, location: 'Ardennes', description: '奥兰多找到老公爵寻求庇护', sequence: 10 },
  { act: 3, scene: 1, location: 'Ardennes', description: '弗雷德里克公爵驱逐奥利弗', sequence: 11 },
  { act: 3, scene: 2, location: 'Ardennes', description: '罗莎琳与奥兰多在森林中相遇', sequence: 12 },
  { act: 3, scene: 3, location: 'Ardennes', description: '试金石与村姑奥德蕾', sequence: 13 },
  { act: 3, scene: 4, location: 'Ardennes', description: '罗莎琳思念奥兰多', sequence: 14 },
  { act: 3, scene: 5, location: 'Ardennes', description: '西莉亚与奥利弗一见钟情', sequence: 15 },
  { act: 4, scene: 1, location: 'Ardennes', description: '罗莎琳与奥兰多模拟恋爱', sequence: 16 },
  { act: 4, scene: 2, location: 'Ardennes', description: '杰奎斯吟唱森林之歌', sequence: 17 },
  { act: 4, scene: 3, location: 'Ardennes', description: '奥利弗讲述奥兰多遇险', sequence: 18 },
  { act: 5, scene: 1, location: 'Ardennes', description: '试金石与威廉争风', sequence: 19 },
  { act: 5, scene: 2, location: 'Ardennes', description: '奥兰多焦急等待罗莎琳', sequence: 20 },
  { act: 5, scene: 3, location: 'Ardennes', description: '试金石准备婚礼', sequence: 21 },
  { act: 5, scene: 4, location: 'Ardennes', description: '四对新人婚礼，公爵归位', sequence: 22 }
];

const playTexts = [
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 1, speaker: 'Antonio', text: 'In sooth, I know not why I am so sad: It wearies me; you say it wearies you; But how I caught it, found it, or came by it, What stuff \'tis made of, whereof it is born, I am to learn; And such a want-wit sadness makes of me, That I have much ado to know myself.' },
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 2, speaker: 'Salarino', text: 'Your mind is tossing on the ocean; There, where your argosies with portly sail, Like signiors and rich burghers on the flood, Or, as it were, the pageants of the sea, Do overpeer the petty traffickers, That curtsy to them, do them reverence, As they fly by them with their woven wings.' },
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 3, speaker: 'Salarino', text: 'I would have stay\'d till I had made you merry, If worthier friends had not prevented me.' },
  { play: 'The Merchant of Venice', act: 1, scene: 2, line: 1, speaker: 'Portia', text: 'By my troth, Nerissa, my little body is aweary of this great world.' },
  { play: 'The Merchant of Venice', act: 1, scene: 3, line: 1, speaker: 'Shylock', text: 'Three thousand ducats; well.' },
  { play: 'The Merchant of Venice', act: 1, scene: 3, line: 2, speaker: 'Bassanio', text: 'Ay, sir, for three months.' },
  { play: 'The Merchant of Venice', act: 2, scene: 1, line: 1, speaker: 'Portia', text: 'Go, draw aside the curtains, and discover The several caskets to this noble prince.' },
  { play: 'The Merchant of Venice', act: 2, scene: 7, line: 1, speaker: 'Prince of Morocco', text: 'The first, of gold, who this inscription bears: "Who chooseth me shall gain what many men desire."' },
  { play: 'The Merchant of Venice', act: 3, scene: 1, line: 1, speaker: 'Salarino', text: 'Now, what news on the Rialto?' },
  { play: 'The Merchant of Venice', act: 3, scene: 2, line: 1, speaker: 'Bassanio', text: 'So may the outward shows be least themselves: The world is still deceived with ornament.' },
  { play: 'The Merchant of Venice', act: 4, scene: 1, line: 1, speaker: 'Duke', text: 'What, is Antonio here?' },
  { play: 'The Merchant of Venice', act: 4, scene: 1, line: 2, speaker: 'Antonio', text: 'Ready, so please your grace.' },
  { play: 'The Merchant of Venice', act: 5, scene: 1, line: 1, speaker: 'Lorenzo', text: 'The moon shines bright: in such a night as this, When the sweet wind did gently kiss the trees And they did make no noise, in such a night Troilus methinks mounted the Troyan walls And sighed his soul toward the Grecian tents.' },
  { play: 'Romeo and Juliet', act: 1, scene: 1, line: 1, speaker: 'Sampson', text: 'Gregory, o\' my word, we\'ll not carry coals.' },
  { play: 'Romeo and Juliet', act: 1, scene: 1, line: 2, speaker: 'Gregory', text: 'No, for then we should be colliers.' },
  { play: 'Romeo and Juliet', act: 1, scene: 5, line: 1, speaker: 'Romeo', text: 'What lady is that, which doth enrich the hand Of yonder knight?' },
  { play: 'Romeo and Juliet', act: 2, scene: 2, line: 1, speaker: 'Romeo', text: 'But, soft! what light through yonder window breaks? It is the east, and Juliet is the sun. Arise, fair sun, and kill the envious moon, Who is already sick and pale with grief, That thou her maid art far more fair than she.' },
  { play: 'Romeo and Juliet', act: 2, scene: 3, line: 1, speaker: 'Friar Laurence', text: 'The grey-eyed morn smiles on the frowning night, Chequering the eastern clouds with streaks of light.' },
  { play: 'Romeo and Juliet', act: 3, scene: 1, line: 1, speaker: 'Mercutio', text: 'I pray thee, good Mercutio, let\'s retire: The day is hot, the Capulets abroad, And, if we meet, we shall not scape a brawl.' },
  { play: 'Romeo and Juliet', act: 3, scene: 3, line: 1, speaker: 'Romeo', text: 'What less than dooms-day is the prince\'s doom?' },
  { play: 'Romeo and Juliet', act: 5, scene: 1, line: 1, speaker: 'Romeo', text: 'If I may trust the flattering truth of sleep, My dreams presage some joyful news at hand.' },
  { play: 'Romeo and Juliet', act: 5, scene: 3, line: 1, speaker: 'Paris', text: 'Give me thy torch, boy: hence, and stand aloof.' },
  { play: 'Hamlet', act: 1, scene: 1, line: 1, speaker: 'Bernardo', text: 'Who\'s there?' },
  { play: 'Hamlet', act: 1, scene: 2, line: 1, speaker: 'King Claudius', text: 'Though yet of Hamlet our dear brother\'s death The memory be green.' },
  { play: 'Hamlet', act: 1, scene: 4, line: 1, speaker: 'Hamlet', text: 'The air bites shrewdly; it is very cold.' },
  { play: 'Hamlet', act: 1, scene: 5, line: 1, speaker: 'Ghost', text: 'I am thy father\'s spirit, Doom\'d for a certain term to walk the night.' },
  { play: 'Hamlet', act: 2, scene: 2, line: 1, speaker: 'Polonius', text: 'Give him heedful note; For I mine eyes will rivet to his face.' },
  { play: 'Hamlet', act: 3, scene: 1, line: 1, speaker: 'Hamlet', text: 'To be, or not to be: that is the question: Whether \'tis nobler in the mind to suffer The slings and arrows of outrageous fortune, Or to take arms against a sea of troubles, And by opposing end them?' },
  { play: 'Hamlet', act: 3, scene: 2, line: 1, speaker: 'Hamlet', text: 'Speak the speech, I pray you, as I pronounced it to you.' },
  { play: 'Hamlet', act: 3, scene: 4, line: 1, speaker: 'Queen', text: 'Hamlet, thou hast thy father much offended.' },
  { play: 'Hamlet', act: 5, scene: 1, line: 1, speaker: 'First Clown', text: 'Is she to be buried in Christian burial that wilfully seeks her own salvation?' },
  { play: 'Hamlet', act: 5, scene: 2, line: 1, speaker: 'Hamlet', text: 'So much for this, sir: now shall you see the other; You do remember all the circumstance?' },
  { play: 'Macbeth', act: 1, scene: 1, line: 1, speaker: 'First Witch', text: 'When shall we three meet again In thunder, lightning, or in rain?' },
  { play: 'Macbeth', act: 1, scene: 3, line: 1, speaker: 'First Witch', text: 'Where hast thou been, sister?' },
  { play: 'Macbeth', act: 1, scene: 5, line: 1, speaker: 'Lady Macbeth', text: 'The raven himself is hoarse That croaks the fatal entrance of Duncan Under my battlements.' },
  { play: 'Macbeth', act: 1, scene: 7, line: 1, speaker: 'Macbeth', text: 'If it were done when \'tis done, then \'twere well It were done quickly.' },
  { play: 'Macbeth', act: 2, scene: 1, line: 1, speaker: 'Banquo', text: 'How goes the night, boy?' },
  { play: 'Macbeth', act: 2, scene: 2, line: 1, speaker: 'Lady Macbeth', text: 'That which hath made them drunk hath made me bold.' },
  { play: 'Macbeth', act: 3, scene: 1, line: 1, speaker: 'Banquo', text: 'Thou hast it now: king, Cawdor, Glamis, all, As the weird women promised, and, I fear, Thou play\'dst most foully for\'t.' },
  { play: 'Macbeth', act: 3, scene: 4, line: 1, speaker: 'Macbeth', text: 'You know your own degrees; sit down: at first and last The hearty welcome.' },
  { play: 'Macbeth', act: 4, scene: 1, line: 1, speaker: 'First Witch', text: 'Thrice the brinded cat hath mew\'d.' },
  { play: 'Macbeth', act: 4, scene: 2, line: 1, speaker: 'Lady Macduff', text: 'What had he done, to make him fly the land?' },
  { play: 'Macbeth', act: 5, scene: 1, line: 1, speaker: 'Doctor', text: 'I have two nights watched with you, but can perceive no truth in your report.' },
  { play: 'Macbeth', act: 5, scene: 5, line: 1, speaker: 'Macbeth', text: 'Tomorrow, and tomorrow, and tomorrow, Creeps in this petty pace from day to day To the last syllable of recorded time, And all our yesterdays have lighted fools The way to dusty death.' },
  { play: 'Macbeth', act: 5, scene: 8, line: 1, speaker: 'Macbeth', text: 'What\'s he That was not born of woman? Such a one Am I to fear, or none.' },
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 4, speaker: 'Salarino', text: 'Your ventures are not in one bottom trusted, Nor to one place; nor is my whole estate Upon the fortune of this present year.' },
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 5, speaker: 'Antonio', text: 'Believe me, no: I thank my fortune for it, My ventures are not in one bottom trusted, Nor to one place.' },
  { play: 'The Merchant of Venice', act: 2, scene: 8, line: 1, speaker: 'Salarino', text: 'I never heard a passion so confused, So strange, outrageous, and so variable, As the dog Jew did utter in the streets.' },
  { play: 'The Merchant of Venice', act: 3, scene: 3, line: 1, speaker: 'Shylock', text: 'I\'ll have my bond; speak not against my bond: I have sworn an oath that I will have my bond.' },
  { play: 'Romeo and Juliet', act: 2, scene: 4, line: 1, speaker: 'Mercutio', text: 'Where the devil should this Romeo be? Came he not home to-night?' },
  { play: 'Romeo and Juliet', act: 3, scene: 2, line: 1, speaker: 'Juliet', text: 'Gallop apace, you fiery-footed steeds, Towards Phoebus\' lodging!' },
  { play: 'Romeo and Juliet', act: 4, scene: 1, line: 1, speaker: 'Friar Laurence', text: 'On Thursday, sir? the time is very short.' },
  { play: 'Hamlet', act: 2, scene: 1, line: 1, speaker: 'Polonius', text: 'Give him this money and these notes, Reynaldo.' },
  { play: 'Hamlet', act: 3, scene: 3, line: 1, speaker: 'King Claudius', text: 'I like him not, nor stands it safe with us To let his madness range.' },
  { play: 'Hamlet', act: 4, scene: 3, line: 1, speaker: 'King Claudius', text: 'Hamlet, this deed, for thine especial safety, Which we do tender as we dearly grieve For that which thou hast done, must send thee hence.' },
  { play: 'Macbeth', act: 2, scene: 3, line: 1, speaker: 'Porter', text: 'Here\'s a knocking indeed! If a man were porter of hell-gate, he should have old turning the key.' },
  { play: 'Macbeth', act: 3, scene: 2, line: 1, speaker: 'Lady Macbeth', text: 'Nought\'s had, all\'s spent, Where our desire is got without content.' },
  { play: 'Macbeth', act: 4, scene: 3, line: 1, speaker: 'Malcolm', text: 'Let us seek out some desolate shade, and there Weep our sad bosoms empty.' },
  { play: 'Macbeth', act: 5, scene: 2, line: 1, speaker: 'Menteith', text: 'The English power is near, led on by Malcolm, His uncle Siward and the good Macduff.' },
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 6, speaker: 'Gratiano', text: 'Let me play the fool: With mirth and laughter let old wrinkles come.' },
  { play: 'The Merchant of Venice', act: 1, scene: 1, line: 7, speaker: 'Antonio', text: 'I hold the world but as the world, Gratiano; A stage where every man must play a part, And mine a sad one.' },
  { play: 'The Merchant of Venice', act: 2, scene: 6, line: 1, speaker: 'Gratiano', text: 'This is the pent-house under which Lorenzo Desired us to make stand.' },
  { play: 'The Merchant of Venice', act: 3, scene: 4, line: 1, speaker: 'Portia', text: 'I hold the world but as the world, Gratiano; A stage where every man must play a part.' },
  { play: 'Romeo and Juliet', act: 1, scene: 4, line: 1, speaker: 'Romeo', text: 'What, shall this speech be spoke for our excuse? Or shall we on without a apology?' },
  { play: 'Romeo and Juliet', act: 2, scene: 5, line: 1, speaker: 'Juliet', text: 'The clock struck nine when I did send the nurse.' },
  { play: 'Romeo and Juliet', act: 3, scene: 5, line: 1, speaker: 'Romeo', text: 'Farewell, farewell! one kiss, and I\'ll descend.' },
  { play: 'Romeo and Juliet', act: 4, scene: 3, line: 1, speaker: 'Juliet', text: 'Farewell! God knows when we shall meet again.' },
  { play: 'Hamlet', act: 4, scene: 4, line: 1, speaker: 'Hamlet', text: 'How all occasions do inform against me, And spur my dull revenge!' },
  { play: 'Hamlet', act: 4, scene: 5, line: 1, speaker: 'Gentleman', text: 'Save yourself, my lord: The ocean, overpeering of his list, Eats not the flats with more impetuous haste Than young Laertes.' },
  { play: 'Hamlet', act: 4, scene: 7, line: 1, speaker: 'King Claudius', text: 'Now must your conscience my acquaintance seal, And you must put me in your heart for friend.' },
  { play: 'Macbeth', act: 2, scene: 4, line: 1, speaker: 'Ross', text: 'Thou seest, the heavens, as troubled with man\'s act, Threaten his bloody stage.' },
  { play: 'Macbeth', act: 3, scene: 3, line: 1, speaker: 'First Murderer', text: 'But who did bid thee join with us?' },
  { play: 'Macbeth', act: 3, scene: 5, line: 1, speaker: 'Hecate', text: 'Why, how now, Hecate! you look angerly.' },
  { play: 'Macbeth', act: 3, scene: 6, line: 1, speaker: 'Lennox', text: 'My former speeches have but hit your thoughts.' },
  { play: 'Macbeth', act: 5, scene: 3, line: 1, speaker: 'Macbeth', text: 'Bring me no more reports; let them fly all: Till Birnam wood remove to Dunsinane, I cannot taint with fear.' },
  { play: 'Macbeth', act: 5, scene: 4, line: 1, speaker: 'Malcolm', text: 'Cousins, I hope the days are near at hand That chambers will be safe.' },
  { play: 'Macbeth', act: 5, scene: 6, line: 1, speaker: 'Malcolm', text: 'Now near enough: your leafy screens throw down; And show like those you are.' },
  { play: 'Othello', act: 1, scene: 1, line: 1, speaker: 'Iago', text: 'I am one, sir, that comes to tell you your daughter and the Moor are now making the beast with two backs.' },
  { play: 'Othello', act: 1, scene: 3, line: 1, speaker: 'Othello', text: 'Her father loved me; oft invited me; Still questioned me the story of my life, From year to year, the battles, sieges, fortunes, That I have passed.' },
  { play: 'Othello', act: 3, scene: 3, line: 1, speaker: 'Iago', text: 'O, beware, my lord, of jealousy! It is the green-eyed monster which doth mock The meat it feeds on.' },
  { play: 'Othello', act: 5, scene: 2, line: 1, speaker: 'Othello', text: 'Soft you; a word or two before you go. I have done the state some service, and they know\'t.' },
  { play: 'King Lear', act: 1, scene: 1, line: 1, speaker: 'Lear', text: 'Know that we have divided In three our kingdom: and \'tis our fast intent To shake all cares and business from our age.' },
  { play: 'King Lear', act: 3, scene: 2, line: 1, speaker: 'Lear', text: 'Blow, winds, and crack your cheeks! rage! blow! You cataracts and hurricanoes, spout Till you have drench\'d our steeples, drown\'d the cocks!' },
  { play: 'King Lear', act: 5, scene: 3, line: 1, speaker: 'Lear', text: 'And my poor fool is hang\'d! No, no, no life! Why should a dog, a horse, a rat, have life, And thou no breath at all?' },
  { play: 'The Tempest', act: 1, scene: 2, line: 1, speaker: 'Prospero', text: 'My brother and thy uncle, call\'d Antonio, I pray thee, mark me, that a brother should Be so perfidious!' },
  { play: 'The Tempest', act: 4, scene: 1, line: 1, speaker: 'Prospero', text: 'Our revels now are ended. These our actors, As I foretold you, were all spirits and Are melted into air, into thin air.' },
  { play: 'The Tempest', act: 5, scene: 1, line: 1, speaker: 'Prospero', text: 'Ye elves of hills, brooks, standing lakes and groves, And ye that on the sands with printless foot Do chase the ebbing Neptune.' },
  { play: 'A Midsummer Night\'s Dream', act: 1, scene: 1, line: 1, speaker: 'Theseus', text: 'Now, fair Hippolyta, our nuptial hour Draws on apace; four happy days bring in Another moon.' },
  { play: 'A Midsummer Night\'s Dream', act: 2, scene: 1, line: 1, speaker: 'Puck', text: 'I\'ll put a girdle round about the earth In forty minutes.' },
  { play: 'A Midsummer Night\'s Dream', act: 3, scene: 2, line: 1, speaker: 'Puck', text: 'Lord, what fools these mortals be!' },
  { play: 'Twelfth Night', act: 1, scene: 1, line: 1, speaker: 'Orsino', text: 'If music be the food of love, play on, Give me excess of it; that surfeiting, The appetite may sicken, and so die.' },
  { play: 'Twelfth Night', act: 2, scene: 5, line: 1, speaker: 'Malvolio', text: 'Some are born great, some achieve greatness, and some have greatness thrust upon \'em.' },
  { play: 'As You Like It', act: 2, scene: 7, line: 1, speaker: 'Jaques', text: 'All the world\'s a stage, And all the men and women merely players; They have their exits and their entrances.' },
  { play: 'As You Like It', act: 3, scene: 2, line: 1, speaker: 'Rosalind', text: 'Love is merely a madness, and, I tell you, deserves as well a dark house and a whip as madmen do.' }
];

function createTables() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`CREATE TABLE plays (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        title_cn TEXT NOT NULL,
        year INTEGER,
        genre TEXT,
        description TEXT
      )`);
      
      db.run(`CREATE TABLE locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_cn TEXT,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        country TEXT,
        historical_name TEXT
      )`);
      
      db.run(`CREATE TABLE scenes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        play_id INTEGER NOT NULL,
        act INTEGER NOT NULL,
        scene INTEGER NOT NULL,
        location_id INTEGER,
        description TEXT,
        sequence INTEGER NOT NULL,
        FOREIGN KEY (play_id) REFERENCES plays(id),
        FOREIGN KEY (location_id) REFERENCES locations(id)
      )`);
      
      db.run(`CREATE TABLE place_mentions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        play_id INTEGER NOT NULL,
        scene_id INTEGER,
        location_id INTEGER NOT NULL,
        context TEXT,
        act INTEGER,
        scene INTEGER,
        line_number INTEGER,
        FOREIGN KEY (play_id) REFERENCES plays(id),
        FOREIGN KEY (scene_id) REFERENCES scenes(id),
        FOREIGN KEY (location_id) REFERENCES locations(id)
      )`);
      
      db.run(`CREATE TABLE play_text (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        play_id INTEGER NOT NULL,
        act INTEGER NOT NULL,
        scene INTEGER NOT NULL,
        line_number INTEGER NOT NULL,
        speaker TEXT,
        text TEXT NOT NULL,
        FOREIGN KEY (play_id) REFERENCES plays(id)
      )`, (err) => {
        if (err) reject(err);
        else {
          console.log('数据库表结构创建完成');
          resolve();
        }
      });
    });
  });
}

function insertPlays() {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT INTO plays (title, title_cn, year, genre, description) VALUES (?, ?, ?, ?, ?)');
    let pending = playsData.length;
    
    playsData.forEach(play => {
      stmt.run(play.title, play.title_cn, play.year, play.genre, play.description, (err) => {
        if (err) return reject(err);
        pending--;
        if (pending === 0) {
          stmt.finalize();
          console.log(`戏剧数据已插入: ${playsData.length} 部`);
          resolve();
        }
      });
    });
  });
}

function insertLocations() {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT INTO locations (name, name_cn, lat, lng, country, historical_name) VALUES (?, ?, ?, ?, ?, ?)');
    let pending = locationsData.length;
    
    locationsData.forEach(loc => {
      stmt.run(loc.name, loc.name_cn, loc.lat, loc.lng, loc.country, loc.historical_name, (err) => {
        if (err) return reject(err);
        pending--;
        if (pending === 0) {
          stmt.finalize();
          console.log(`位置数据已插入: ${locationsData.length} 条`);
          resolve();
        }
      });
    });
  });
}

function getPlayIdMap() {
  return new Promise((resolve, reject) => {
    db.all('SELECT id, title FROM plays', (err, rows) => {
      if (err) reject(err);
      else {
        const map = {};
        rows.forEach(p => map[p.title] = p.id);
        resolve(map);
      }
    });
  });
}

function getLocationIdMap() {
  return new Promise((resolve, reject) => {
    db.all('SELECT id, name FROM locations', (err, rows) => {
      if (err) reject(err);
      else {
        const map = {};
        rows.forEach(l => map[l.name] = l.id);
        resolve(map);
      }
    });
  });
}

function insertScenesForPlay(playId, scenes, playTitle, locationIdMap) {
  return new Promise((resolve, reject) => {
    const stmtScene = db.prepare('INSERT INTO scenes (play_id, act, scene, location_id, description, sequence) VALUES (?, ?, ?, ?, ?, ?)');
    const stmtMention = db.prepare('INSERT INTO place_mentions (play_id, scene_id, location_id, context, act, scene) VALUES (?, ?, ?, ?, ?, ?)');
    
    let pending = scenes.length;
    let hasError = false;
    
    scenes.forEach((sc) => {
      const locationId = locationIdMap[sc.location] || null;
      
      stmtScene.run(playId, sc.act, sc.scene, locationId, sc.description, sc.sequence, function(err) {
        if (hasError) return;
        if (err) {
          hasError = true;
          stmtScene.finalize();
          stmtMention.finalize();
          return reject(err);
        }
        
        const sceneId = this.lastID;
        
        if (locationId) {
          const context = `${playTitle} Act ${sc.act} Scene ${sc.scene}: ${sc.description}`;
          stmtMention.run(playId, sceneId, locationId, context, sc.act, sc.scene);
        }
        
        pending--;
        if (pending === 0 && !hasError) {
          stmtScene.finalize();
          stmtMention.finalize();
          resolve();
        }
      });
    });
  });
}

function insertPlayTexts(playIdMap) {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT INTO play_text (play_id, act, scene, line_number, speaker, text) VALUES (?, ?, ?, ?, ?, ?)');
    let pending = playTexts.length;
    
    playTexts.forEach(pt => {
      const playId = playIdMap[pt.play];
      stmt.run(playId, pt.act, pt.scene, pt.line, pt.speaker, pt.text, (err) => {
        if (err) return reject(err);
        pending--;
        if (pending === 0) {
          stmt.finalize();
          console.log('戏剧文本片段数据已插入');
          resolve();
        }
      });
    });
  });
}

async function initDatabase() {
  try {
    await createTables();
    await insertPlays();
    await insertLocations();
    
    const playIdMap = await getPlayIdMap();
    console.log('Play ID map:', playIdMap);
    
    const locationIdMap = await getLocationIdMap();
    
    await insertScenesForPlay(playIdMap['The Merchant of Venice'], merchantScenes, 'The Merchant of Venice', locationIdMap);
    console.log('《威尼斯商人》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['Romeo and Juliet'], romeoScenes, 'Romeo and Juliet', locationIdMap);
    console.log('《罗密欧与朱丽叶》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['Hamlet'], hamletScenes, 'Hamlet', locationIdMap);
    console.log('《哈姆雷特》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['Macbeth'], macbethScenes, 'Macbeth', locationIdMap);
    console.log('《麦克白》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['Othello'], othelloScenes, 'Othello', locationIdMap);
    console.log('《奥赛罗》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['King Lear'], learScenes, 'King Lear', locationIdMap);
    console.log('《李尔王》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['The Tempest'], tempestScenes, 'The Tempest', locationIdMap);
    console.log('《暴风雨》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['A Midsummer Night\'s Dream'], midsummerScenes, 'A Midsummer Night\'s Dream', locationIdMap);
    console.log('《仲夏夜之梦》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['Twelfth Night'], twelfthNightScenes, 'Twelfth Night', locationIdMap);
    console.log('《第十二夜》场景数据已插入');
    
    await insertScenesForPlay(playIdMap['As You Like It'], asYouLikeItScenes, 'As You Like It', locationIdMap);
    console.log('《皆大欢喜》场景数据已插入');
    
    await insertPlayTexts(playIdMap);
    
    db.close(() => {
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║                    数据库初始化完成！                        ║');
      console.log('╠════════════════════════════════════════════════════════════╣');
      console.log(`║  位置数据: ${locationsData.length.toString().padEnd(47)}║`);
      console.log(`║  戏剧数据: ${playsData.length.toString().padEnd(47)}║`);
      console.log(`║  场景数据: ${(merchantScenes.length + romeoScenes.length + hamletScenes.length + macbethScenes.length + othelloScenes.length + learScenes.length + tempestScenes.length + midsummerScenes.length + twelfthNightScenes.length + asYouLikeItScenes.length).toString().padEnd(47)}║`);
      console.log('╚════════════════════════════════════════════════════════════╝');
    });
    
  } catch (error) {
    console.error('初始化失败:', error);
    db.close(() => process.exit(1));
  }
}

initDatabase();
