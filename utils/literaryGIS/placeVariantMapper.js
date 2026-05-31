class PlaceVariantMapper {
  constructor() {
    this.variantRegistry = new Map();
    this.canonicalIndex = new Map();
    this.historicalPeriods = {
      ANCIENT: 'ancient',
      MEDIEVAL: 'medieval',
      RENAISSANCE: 'renaissance',
      MODERN: 'modern'
    };
    this.variantTypes = {
      HISTORICAL_NAME: 'historical_name',
      ETHNONYM: 'ethnonym',
      DEMONYM: 'demonym',
      EPITHET: 'epithet',
      TRANSLATION: 'translation',
      ABBREVIATION: 'abbreviation',
      DESCRIPTIVE: 'descriptive',
      POLITICAL: 'political'
    };
    this.initRegistry();
  }

  initRegistry() {
    this._registerItalianCityStates();
    this._registerEuropeanKingdoms();
    this._registerMediterraneanLocations();
    this._registerBritishIsles();
    this._registerMiddleEast();
    this._registerDescriptiveEpithets();
    this._registerDemonyms();
  }

  _registerItalianCityStates() {
    this.registerVariantGroup({
      canonicalName: 'Venice',
      canonicalNameCn: '威尼斯',
      variants: [
        { form: 'Venetia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.95 },
        { form: 'La Serenissima', type: this.variantTypes.EPITHET, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Serenissima', type: this.variantTypes.EPITHET, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'Serene Republic', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Republic of Venice', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Venice Republic', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'Venetian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Florence',
      canonicalNameCn: '佛罗伦萨',
      variants: [
        { form: 'Florentia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'Firenze', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Florentine Republic', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Tuscany', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'Florentine', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Padua',
      canonicalNameCn: '帕多瓦',
      variants: [
        { form: 'Patavium', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the University of Padua', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'Paduan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Verona',
      canonicalNameCn: '维罗纳',
      variants: [
        { form: 'the city of Verona', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Veronan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 },
        { form: 'fair Verona', type: this.variantTypes.EPITHET, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Mantua',
      canonicalNameCn: '曼图亚',
      variants: [
        { form: 'Mantova', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Duchy of Mantua', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Mantuan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Rome',
      canonicalNameCn: '罗马',
      variants: [
        { form: 'Roma', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the Eternal City', type: this.variantTypes.EPITHET, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the city of Rome', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Roman', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 },
        { form: 'the Holy City', type: this.variantTypes.EPITHET, period: this.historicalPeriods.MEDIEVAL, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Genoa',
      canonicalNameCn: '热那亚',
      variants: [
        { form: 'Genua', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'Genova', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Republic of Genoa', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Genoese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Naples',
      canonicalNameCn: '那不勒斯',
      variants: [
        { form: 'Neapolis', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'Napoli', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Kingdom of Naples', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Neapolitan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Milan',
      canonicalNameCn: '米兰',
      variants: [
        { form: 'Mediolanum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'Milano', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Duchy of Milan', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Ambrosian Republic', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'Milanese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Pisa',
      canonicalNameCn: '比萨',
      variants: [
        { form: 'Pisae', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Pisa', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Pisan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Siena',
      canonicalNameCn: '锡耶纳',
      variants: [
        { form: 'Sena', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the Republic of Siena', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Sienese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Bologna',
      canonicalNameCn: '博洛尼亚',
      variants: [
        { form: 'Bononia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the University of Bologna', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'Bolognese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Ferrara',
      canonicalNameCn: '费拉拉',
      variants: [
        { form: 'Ferraria', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Duchy of Ferrara', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Ferrarese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Lucca',
      canonicalNameCn: '卢卡',
      variants: [
        { form: 'Luca', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Republic of Lucca', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Luccan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Belmont',
      canonicalNameCn: '贝尔蒙特',
      variants: [
        { form: 'Portia\'s estate', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'the country house of Belmont', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Inverness',
      canonicalNameCn: '因弗内斯',
      variants: [
        { form: 'Macbeth\'s castle', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 },
        { form: 'the castle of Inverness', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Dunsinane',
      canonicalNameCn: '邓西嫩',
      variants: [
        { form: 'Dunsinane castle', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'the royal castle of Dunsinane', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Birnam',
      canonicalNameCn: '比尔南',
      variants: [
        { form: 'Birnam wood', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the wood of Birnam', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Athens',
      canonicalNameCn: '雅典',
      variants: [
        { form: 'Athenae', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Athens', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Athenian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Alexandria',
      canonicalNameCn: '亚历山大',
      variants: [
        { form: 'Alexandreia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Alexandria', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Ravenna',
      canonicalNameCn: '拉文纳',
      variants: [
        { form: 'the city of Ravenna', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Ravenna town', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Arezzo',
      canonicalNameCn: '阿雷佐',
      variants: [
        { form: 'Arretium', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Arezzo', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Modena',
      canonicalNameCn: '摩德纳',
      variants: [
        { form: 'Mutina', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Modena', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Parma',
      canonicalNameCn: '帕尔马',
      variants: [
        { form: 'the city of Parma', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Duchy of Parma', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Pavia',
      canonicalNameCn: '帕维亚',
      variants: [
        { form: 'Ticinum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Pavia', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Turin',
      canonicalNameCn: '都灵',
      variants: [
        { form: 'Taurinum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Turin', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Bergamo',
      canonicalNameCn: '贝加莫',
      variants: [
        { form: 'Bergomum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Bergamo', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Brescia',
      canonicalNameCn: '布雷西亚',
      variants: [
        { form: 'Brixia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Brescia', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Illyria',
      canonicalNameCn: '伊利里亚',
      variants: [
        { form: 'Illyricum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the Illyrian coast', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Dalmatia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Roussillon',
      canonicalNameCn: '鲁西永',
      variants: [
        { form: 'Ruscinium', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the County of Roussillon', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Roussillon region', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Bohemia',
      canonicalNameCn: '波西米亚',
      variants: [
        { form: 'Boiohaemum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the Kingdom of Bohemia', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Bohemian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Navarre',
      canonicalNameCn: '纳瓦拉',
      variants: [
        { form: 'Navarra', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Kingdom of Navarre', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Navarrese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Vienna',
      canonicalNameCn: '维也纳',
      variants: [
        { form: 'Vindobona', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'Wien', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the Austrian court', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'the Hapsburg court', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Lisbon',
      canonicalNameCn: '里斯本',
      variants: [
        { form: 'Olisipo', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Lisbon', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Ghent',
      canonicalNameCn: '根特',
      variants: [
        { form: 'Gandavum', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Ghent', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Brussels',
      canonicalNameCn: '布鲁塞尔',
      variants: [
        { form: 'Bruxelles', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the city of Brussels', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Amsterdam',
      canonicalNameCn: '阿姆斯特丹',
      variants: [
        { form: 'Amstelredam', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.95 },
        { form: 'the city of Amsterdam', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Hamburg',
      canonicalNameCn: '汉堡',
      variants: [
        { form: 'Hammaburg', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.95 },
        { form: 'the city of Hamburg', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Cologne',
      canonicalNameCn: '科隆',
      variants: [
        { form: 'Colonia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Cologne', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Augsburg',
      canonicalNameCn: '奥格斯堡',
      variants: [
        { form: 'Augusta', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Augsburg', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Fugger city', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Nuremberg',
      canonicalNameCn: '纽伦堡',
      variants: [
        { form: 'Nuremberga', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.95 },
        { form: 'the city of Nuremberg', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Frankfurt',
      canonicalNameCn: '法兰克福',
      variants: [
        { form: 'Franconofurd', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.95 },
        { form: 'the city of Frankfurt', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Prague',
      canonicalNameCn: '布拉格',
      variants: [
        { form: 'Praga', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.95 },
        { form: 'the city of Prague', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Bohemian capital', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Bohemian court', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Krakow',
      canonicalNameCn: '克拉科夫',
      variants: [
        { form: 'Cracovia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.95 },
        { form: 'the city of Krakow', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Polish capital', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Hungary',
      canonicalNameCn: '匈牙利',
      variants: [
        { form: 'the Kingdom of Hungary', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Hungarian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 },
        { form: 'Magyar', type: this.variantTypes.ETHNONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Portugal',
      canonicalNameCn: '葡萄牙',
      variants: [
        { form: 'Lusitania', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the Portuguese kingdom', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the realm of Portugal', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Barcelona',
      canonicalNameCn: '巴塞罗那',
      variants: [
        { form: 'Barcino', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Barcelona', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Catalan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'Catalonia', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Seville',
      canonicalNameCn: '塞维利亚',
      variants: [
        { form: 'Hispalis', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'Sevilla', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'the city of Seville', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Andalusia', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Granada',
      canonicalNameCn: '格拉纳达',
      variants: [
        { form: 'Garnata', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.95 },
        { form: 'the Kingdom of Granada', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Granadine', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Antwerp',
      canonicalNameCn: '安特卫普',
      variants: [
        { form: 'Antverpia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Antwerp', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Spanish Netherlands', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Sardinia',
      canonicalNameCn: '撒丁岛',
      variants: [
        { form: 'the island of Sardinia', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Sardinian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Corsica',
      canonicalNameCn: '科西嘉',
      variants: [
        { form: 'the island of Corsica', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Corsican', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Smyrna',
      canonicalNameCn: '士麦那',
      variants: [
        { form: 'the city of Smyrna', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Smyrnean', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Antioch',
      canonicalNameCn: '安提阿',
      variants: [
        { form: 'Antiochia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Antioch', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Antiochian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Ephesus',
      canonicalNameCn: '以弗所',
      variants: [
        { form: 'Ephesos', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Ephesus', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Ephesian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Tarsus',
      canonicalNameCn: '大数',
      variants: [
        { form: 'Tarsos', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Tarsus', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Tarsian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });
  }

  _registerEuropeanKingdoms() {
    this.registerVariantGroup({
      canonicalName: 'France',
      canonicalNameCn: '法兰西',
      variants: [
        { form: 'the French kingdom', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the realm of France', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Gaul', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.8 },
        { form: 'French', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'England',
      canonicalNameCn: '英格兰',
      variants: [
        { form: 'the English kingdom', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Albion', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.8 },
        { form: 'the realm of England', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Britain', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'English', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Scotland',
      canonicalNameCn: '苏格兰',
      variants: [
        { form: 'Alba', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.9 },
        { form: 'Caledonia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.85 },
        { form: 'the Scottish kingdom', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the land of the Scots', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'Scottish', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Spain',
      canonicalNameCn: '西班牙',
      variants: [
        { form: 'Hispania', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the Spanish kingdom', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the realm of Spain', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Castile', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'Aragon', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'Spanish', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Germany',
      canonicalNameCn: '德意志',
      variants: [
        { form: 'Germania', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the Holy Roman Empire', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the German lands', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'German', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Italy',
      canonicalNameCn: '意大利',
      variants: [
        { form: 'Italia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the Italian peninsula', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the land of Italy', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'Italian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Greece',
      canonicalNameCn: '希腊',
      variants: [
        { form: 'Hellas', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the Greek lands', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Peloponnese', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.ANCIENT, confidence: 0.75 },
        { form: 'Morea', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.75 },
        { form: 'Greek', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });
  }

  _registerMediterraneanLocations() {
    this.registerVariantGroup({
      canonicalName: 'Troy',
      canonicalNameCn: '特洛伊',
      variants: [
        { form: 'Ilium', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Troy', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.ANCIENT, confidence: 0.85 },
        { form: 'Trojan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.ANCIENT, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Cyprus',
      canonicalNameCn: '塞浦路斯',
      variants: [
        { form: 'Kypros', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the isle of Cyprus', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Cypriot', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Crete',
      canonicalNameCn: '克里特',
      variants: [
        { form: 'Candia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.9 },
        { form: 'the isle of Crete', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Cretan', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Rhodes',
      canonicalNameCn: '罗得岛',
      variants: [
        { form: 'Rhodus', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the isle of Rhodes', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Rhodian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Sicily',
      canonicalNameCn: '西西里',
      variants: [
        { form: 'Sicilia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the island of Sicily', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Sicilian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Messina',
      canonicalNameCn: '墨西拿',
      variants: [
        { form: 'Messana', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Messina', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Messinese', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });
  }

  _registerBritishIsles() {
    this.registerVariantGroup({
      canonicalName: 'Elsinore',
      canonicalNameCn: '埃尔西诺',
      variants: [
        { form: 'Helsingør', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.95 },
        { form: 'the castle of Elsinore', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Kronborg', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Danish court', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Copenhagen',
      canonicalNameCn: '哥本哈根',
      variants: [
        { form: 'the Danish capital', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Copenhagen town', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'London',
      canonicalNameCn: '伦敦',
      variants: [
        { form: 'Londinium', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of London', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'London town', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 },
        { form: 'the English court', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Edinburgh',
      canonicalNameCn: '爱丁堡',
      variants: [
        { form: 'Dunedin', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.MEDIEVAL, confidence: 0.9 },
        { form: 'the Scottish capital', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Edinburgh town', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.8 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Paris',
      canonicalNameCn: '巴黎',
      variants: [
        { form: 'Lutetia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Paris', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Parisian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 },
        { form: 'the French court', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 }
      ]
    });
  }

  _registerMiddleEast() {
    this.registerVariantGroup({
      canonicalName: 'Egypt',
      canonicalNameCn: '埃及',
      variants: [
        { form: 'Aegyptus', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the land of Egypt', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'the Nile delta', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.7 },
        { form: 'Egyptian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Antioch',
      canonicalNameCn: '安提阿',
      variants: [
        { form: 'Antiochia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Antioch', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Antiochian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Ephesus',
      canonicalNameCn: '以弗所',
      variants: [
        { form: 'Ephesos', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Ephesus', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Ephesian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Tarsus',
      canonicalNameCn: '大数',
      variants: [
        { form: 'Tarsos', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.95 },
        { form: 'the city of Tarsus', type: this.variantTypes.DESCRIPTIVE, period: this.historicalPeriods.RENAISSANCE, confidence: 0.85 },
        { form: 'Tarsian', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });

    this.registerVariantGroup({
      canonicalName: 'Turkey',
      canonicalNameCn: '土耳其',
      variants: [
        { form: 'Anatolia', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.9 },
        { form: 'the Ottoman Empire', type: this.variantTypes.POLITICAL, period: this.historicalPeriods.RENAISSANCE, confidence: 0.9 },
        { form: 'Asia Minor', type: this.variantTypes.HISTORICAL_NAME, period: this.historicalPeriods.ANCIENT, confidence: 0.85 },
        { form: 'Turkish', type: this.variantTypes.DEMONYM, period: this.historicalPeriods.RENAISSANCE, confidence: 0.75 }
      ]
    });
  }

  _registerDescriptiveEpithets() {
    this.commonEpithets = [
      'fair', 'ancient', 'famous', 'royal', 'noble', 'good', 'sweet', 'great',
      'holy', 'eternal', 'proud', 'war-like', 'merchant', 'sea-girt'
    ];
  }

  _registerDemonyms() {
    this.demonymPatterns = {
      'Venice': ['Venetian'], 'Florence': ['Florentine'], 'Rome': ['Roman'],
      'Naples': ['Neapolitan'], 'Milan': ['Milanese'], 'Genoa': ['Genoese'],
      'Verona': ['Veronan'], 'Padua': ['Paduan'], 'Siena': ['Sienese'],
      'Bologna': ['Bolognese'], 'Ferrara': ['Ferrarese'], 'Pisa': ['Pisan'],
      'Lucca': ['Luccan'], 'Mantua': ['Mantuan'], 'Messina': ['Messinese'],
      'France': ['French'], 'England': ['English'], 'Scotland': ['Scottish'],
      'Spain': ['Spanish'], 'Germany': ['German'], 'Italy': ['Italian'],
      'Greece': ['Greek'], 'Egypt': ['Egyptian'], 'Turkey': ['Turkish'],
      'Troy': ['Trojan'], 'Cyprus': ['Cypriot'], 'Crete': ['Cretan'],
      'Rhodes': ['Rhodian'], 'Sicily': ['Sicilian'], 'Paris': ['Parisian'],
      'Antioch': ['Antiochian'], 'Ephesus': ['Ephesian'], 'Tarsus': ['Tarsian'],
      'Athens': ['Athenian']
    };
  }

  registerVariantGroup(group) {
    const { canonicalName, canonicalNameCn, variants } = group;
    
    const entry = {
      canonicalName,
      canonicalNameCn,
      variants: []
    };

    variants.forEach(variant => {
      const variantEntry = {
        ...variant,
        formLower: variant.form.toLowerCase()
      };
      entry.variants.push(variantEntry);
      this.variantRegistry.set(variantEntry.formLower, {
        canonicalName,
        canonicalNameCn,
        ...variantEntry
      });
    });

    this.canonicalIndex.set(canonicalName.toLowerCase(), entry);
  }

  lookup(variantForm) {
    const lowerForm = variantForm.toLowerCase().trim();
    return this.variantRegistry.get(lowerForm) || null;
  }

  getCanonicalVariants(canonicalName) {
    const entry = this.canonicalIndex.get(canonicalName.toLowerCase());
    return entry ? entry.variants : [];
  }

  getCanonicalName(variantForm) {
    const lookup = this.lookup(variantForm);
    return lookup ? lookup.canonicalName : null;
  }

  getCanonicalNameCn(variantForm) {
    const lookup = this.lookup(variantForm);
    return lookup ? lookup.canonicalNameCn : null;
  }

  getAllFormsForCanonical(canonicalName) {
    const entry = this.canonicalIndex.get(canonicalName.toLowerCase());
    if (!entry) return [canonicalName];
    
    return [
      canonicalName,
      ...entry.variants.map(v => v.form)
    ];
  }

  getAllVariantsByPeriod(period) {
    const results = [];
    for (const [form, mapping] of this.variantRegistry.entries()) {
      if (mapping.period === period) {
        results.push({
          canonicalName: mapping.canonicalName,
          canonicalNameCn: mapping.canonicalNameCn,
          variant: form,
          type: mapping.type,
          confidence: mapping.confidence
        });
      }
    }
    return results;
  }

  getAllVariantsByType(type) {
    const results = [];
    for (const [form, mapping] of this.variantRegistry.entries()) {
      if (mapping.type === type) {
        results.push({
          canonicalName: mapping.canonicalName,
          canonicalNameCn: mapping.canonicalNameCn,
          variant: form,
          period: mapping.period,
          confidence: mapping.confidence
        });
      }
    }
    return results;
  }

  generateNameVariations(baseName) {
    const variations = [];
    const epithets = this.commonEpithets;
    
    variations.push(baseName);
    epithets.forEach(epithet => {
      variations.push(`${epithet} ${baseName}`);
    });
    variations.push(`the city of ${baseName}`);
    
    return variations;
  }

  matchTextToPlaces(text, options = {}) {
    const { 
      minConfidence = 0.5, 
      periods = null, 
      types = null 
    } = options;
    
    const matches = [];
    const textLower = text.toLowerCase();
    
    for (const [variantForm, mapping] of this.variantRegistry.entries()) {
      if (minConfidence && mapping.confidence < minConfidence) continue;
      if (periods && !periods.includes(mapping.period)) continue;
      if (types && !types.includes(mapping.type)) continue;
      
      if (textLower.includes(variantForm)) {
        matches.push({
          matchedText: variantForm,
          canonicalName: mapping.canonicalName,
          canonicalNameCn: mapping.canonicalNameCn,
          type: mapping.type,
          period: mapping.period,
          confidence: mapping.confidence
        });
      }
    }
    
    return matches.sort((a, b) => b.confidence - a.confidence);
  }

  getStats() {
    return {
      totalCanonicalNames: this.canonicalIndex.size,
      totalVariants: this.variantRegistry.size,
      variantsByPeriod: {
        ancient: this.getAllVariantsByPeriod(this.historicalPeriods.ANCIENT).length,
        medieval: this.getAllVariantsByPeriod(this.historicalPeriods.MEDIEVAL).length,
        renaissance: this.getAllVariantsByPeriod(this.historicalPeriods.RENAISSANCE).length,
        modern: this.getAllVariantsByPeriod(this.historicalPeriods.MODERN).length
      },
      variantsByType: {
        historical_name: this.getAllVariantsByType(this.variantTypes.HISTORICAL_NAME).length,
        ethnonym: this.getAllVariantsByType(this.variantTypes.ETHNONYM).length,
        demonym: this.getAllVariantsByType(this.variantTypes.DEMONYM).length,
        epithet: this.getAllVariantsByType(this.variantTypes.EPITHET).length,
        translation: this.getAllVariantsByType(this.variantTypes.TRANSLATION).length,
        abbreviation: this.getAllVariantsByType(this.variantTypes.ABBREVIATION).length,
        descriptive: this.getAllVariantsByType(this.variantTypes.DESCRIPTIVE).length,
        political: this.getAllVariantsByType(this.variantTypes.POLITICAL).length
      }
    };
  }

  exportVariantLibrary() {
    const canonicalNamesArray = Array.from(this.canonicalIndex.entries()).map(([name, entry]) => ({
      canonicalName: entry.canonicalName,
      canonicalNameCn: entry.canonicalNameCn,
      variants: entry.variants
    }));
    
    return {
      canonicalNames: canonicalNamesArray,
      totalCanonicalNames: canonicalNamesArray.length,
      totalVariants: canonicalNamesArray.reduce((sum, entry) => sum + entry.variants.length, 0),
      variantTypes: this.variantTypes,
      historicalPeriods: this.historicalPeriods
    };
  }

  exportToJSON() {
    const data = {
      canonicalNames: Array.from(this.canonicalIndex.entries()).map(([name, entry]) => ({
        canonicalName: entry.canonicalName,
        canonicalNameCn: entry.canonicalNameCn,
        variants: entry.variants
      }))
    };
    return JSON.stringify(data, null, 2);
  }
}

const mapper = new PlaceVariantMapper();

module.exports = mapper;
module.exports.PlaceVariantMapper = PlaceVariantMapper;
