class ShakespeareGeoViz {
  constructor() {
    this.mapRenderer = null;
    this.animationController = null;
    this.plays = [];
    this.currentPlay = null;
    this.currentPlayData = null;
    this.genreFilter = 'all';
    this.searchQuery = '';
    this.spatialNarrativeData = null;

    this.init();
  }

  async init() {
    this.initMap();
    this.initAnimation();
    this.bindEvents();
    await this.loadPlays();
    await this.loadMapData();
  }

  initMap() {
    this.mapRenderer = new MapRenderer('mapCanvas');
    this.animationController = new AnimationController(this.mapRenderer);

    this.animationController.onSceneChange = (timelineItem, index) => {
      this.updateSceneInfo(timelineItem);
      this.updateSceneDetails(timelineItem, index);
    };

    this.animationController.onProgress = (current, total) => {
      this.updateProgress(current, total);
    };

    this.animationController.onComplete = () => {
      this.onAnimationComplete();
    };

    this.mapRenderer.onLocationClick = (location) => {
      this.handleLocationClick(location);
    };
  }

  initAnimation() {}

  bindEvents() {
    document.getElementById('btnPlay').addEventListener('click', () => this.handlePlay());
    document.getElementById('btnPause').addEventListener('click', () => this.handlePause());
    document.getElementById('btnReset').addEventListener('click', () => this.handleReset());
    document.getElementById('btnAnalyze').addEventListener('click', () => this.handleAnalyzeText());

    document.getElementById('speedRange').addEventListener('input', (e) => {
      const speed = parseFloat(e.target.value);
      this.animationController.setSpeed(speed);
      document.getElementById('speedValue').textContent = speed + 'x';
    });

    document.getElementById('showPaths').addEventListener('change', (e) => {
      this.animationController.setShowPaths(e.target.checked);
    });

    document.getElementById('timelineSlider').addEventListener('input', (e) => {
      if (!this.currentPlayData || !this.currentPlayData.timeline) return;
      const total = this.currentPlayData.timeline.length;
      const percentage = parseInt(e.target.value);
      const index = Math.min(Math.round((percentage / 100) * (total - 1)), total - 1);
      if (index >= 0 && index < total) {
        this.animationController.goToScene(index);
      }
    });

    document.getElementById('genreFilter').addEventListener('change', (e) => {
      this.genreFilter = e.target.value;
      this.renderPlayList();
    });

    document.getElementById('playSearch').addEventListener('input', (e) => {
      this.searchQuery = e.target.value.trim();
      this.renderPlayList();
    });

    document.getElementById('showHeatmap').addEventListener('change', (e) => {
      if (e.target.checked && this.currentPlayData && this.currentPlayData.locationHeatmap) {
        this.mapRenderer.setHeatmapData(this.currentPlayData.locationHeatmap);
      } else {
        this.mapRenderer.setHeatmapData([]);
      }
    });
  }

  async loadPlays() {
    try {
      const response = await fetch('/api/plays');
      const result = await response.json();
      if (result.success) {
        this.plays = result.data;
        this.renderPlayList();
        this.updateStats(result.data);
      }
    } catch (error) {
      console.error('加载戏剧列表失败:', error);
    }
  }

  async loadMapData() {
    try {
      const response = await fetch('/api/map/data');
      const result = await response.json();
      if (result.success) {
        this.mapRenderer.setMapData(result.data);
      }
    } catch (error) {
      console.error('加载地图数据失败:', error);
    }
  }

  renderPlayList() {
    const playList = document.getElementById('playList');
    playList.innerHTML = '';

    const genreCounts = { all: this.plays.length, Comedy: 0, Tragedy: 0, Romance: 0 };
    this.plays.forEach(p => { if (genreCounts[p.genre] !== undefined) genreCounts[p.genre]++; });

    document.getElementById('genreStats').innerHTML =
      `喜剧 ${genreCounts.Comedy} · 悲剧 ${genreCounts.Tragedy} · 传奇 ${genreCounts.Romance || 0}`;

    let filtered = this.plays;
    if (this.genreFilter !== 'all') {
      filtered = filtered.filter(p => p.genre === this.genreFilter);
    }
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(q) || p.title_cn.includes(q)
      );
    }

    if (filtered.length === 0) {
      playList.innerHTML = '<p class="placeholder">没有匹配的戏剧</p>';
      return;
    }

    filtered.forEach(play => {
      const playItem = document.createElement('div');
      playItem.className = 'play-item' + (this.currentPlay && this.currentPlay.id === play.id ? ' active' : '');
      playItem.dataset.id = play.id;
      const genreClass = play.genre || 'Unknown';
      playItem.innerHTML = `
        <div class="play-title">${play.title}</div>
        <div class="play-title-cn">${play.title_cn}</div>
        <div class="play-meta">
          <span class="play-year">${play.year}</span>
          <span class="play-genre ${genreClass}">${genreClass}</span>
          <span class="play-location-count">📍${play.location_count || 0}</span>
        </div>
      `;
      playItem.addEventListener('click', () => this.selectPlay(play.id));
      playList.appendChild(playItem);
    });
  }

  updateStats(plays) {
    const totalScenes = plays.reduce((sum, p) => sum + (p.scene_count || 0), 0);
    const totalLocations = plays.reduce((sum, p) => sum + (p.location_count || 0), 0);
    document.getElementById('statPlays').textContent = plays.length;
    document.getElementById('statLocations').textContent = totalLocations;
    document.getElementById('statScenes').textContent = totalScenes;
  }

  async selectPlay(playId) {
    document.querySelectorAll('.play-item').forEach(item => {
      item.classList.remove('active');
      if (parseInt(item.dataset.id) === playId) item.classList.add('active');
    });

    this.animationController.reset();
    this.spatialNarrativeData = null;

    try {
      const [timelineRes, spatialRes] = await Promise.all([
        fetch(`/api/plays/${playId}/timeline`),
        fetch(`/api/gis/plays/${playId}/spatial-narrative`)
      ]);
      const timelineResult = await timelineRes.json();
      const spatialResult = await spatialRes.json();

      if (timelineResult.success) {
        this.currentPlayData = timelineResult.data;
        this.currentPlay = this.currentPlayData.play;
        this.animationController.setPlayData(this.currentPlayData);
        this.updatePlayInfo();
        this.updateLocationStats();
        this.updateTimeline();
        this.updateRouteInfo();
        this.resetUI();

        if (this.currentPlayData.locationHeatmap) {
          const heatmapLocations = this.currentPlayData.locationHeatmap.map(loc => ({
            ...loc,
            mention_count: loc.sceneCount
          }));
          this.mapRenderer.setLocations(heatmapLocations);
          if (document.getElementById('showHeatmap').checked) {
            this.mapRenderer.setHeatmapData(this.currentPlayData.locationHeatmap);
          }
        }

        this.mapRenderer.render();
      }

      if (spatialResult.success) {
        this.spatialNarrativeData = spatialResult.data;
        this.updateNarrativeArc();
        this.updateVariantInfo();
      }
    } catch (error) {
      console.error('加载戏剧数据失败:', error);
    }
  }

  updatePlayInfo() {
    const infoContent = document.getElementById('playInfoContent');
    if (!this.currentPlay) {
      infoContent.innerHTML = '<p class="placeholder">请选择一部戏剧开始探索</p>';
      return;
    }
    infoContent.innerHTML = `
      <p class="play-description">${this.currentPlay.description}</p>
      <div class="info-stats">
        <div class="info-stat">
          <span class="info-stat-value">${this.currentPlayData.totalScenes}</span>
          <span class="info-stat-label">场景</span>
        </div>
        <div class="info-stat">
          <span class="info-stat-value">${this.currentPlayData.locationHeatmap ? this.currentPlayData.locationHeatmap.length : 0}</span>
          <span class="info-stat-label">地点</span>
        </div>
        <div class="info-stat">
          <span class="info-stat-value">${this.currentPlay.year}</span>
          <span class="info-stat-label">年份</span>
        </div>
        <div class="info-stat">
          <span class="info-stat-value">${this.currentPlay.genre}</span>
          <span class="info-stat-label">类型</span>
        </div>
      </div>
    `;
  }

  updateLocationStats() {
    const locationList = document.getElementById('locationList');
    if (!this.currentPlayData || !this.currentPlayData.allLocations) {
      locationList.innerHTML = '<p class="placeholder">请选择一部戏剧查看地点分布</p>';
      return;
    }
    locationList.innerHTML = '';
    this.currentPlayData.allLocations.forEach(loc => {
      const locationItem = document.createElement('div');
      locationItem.className = 'location-item';
      locationItem.innerHTML = `
        <span>
          <span class="location-name">${loc.location.name}</span>
          <span class="location-name-cn">${loc.location.name_cn}</span>
        </span>
        <span class="location-count">${loc.sceneCount}场</span>
      `;
      locationItem.addEventListener('click', () => {
        const index = this.currentPlayData.timeline.findIndex(t =>
          t.location && t.location.name === loc.location.name
        );
        if (index >= 0) this.animationController.goToScene(index);
      });
      locationList.appendChild(locationItem);
    });
  }

  updateTimeline() {
    const timelineMarkers = document.getElementById('timelineMarkers');
    timelineMarkers.innerHTML = '';
    if (!this.currentPlayData || !this.currentPlayData.timeline) return;
    const total = this.currentPlayData.timeline.length;

    const narrativeTypes = {
      'exposition': '#4a235a', 'rising_action': '#1e5631',
      'climax': '#8b0000', 'falling_action': '#6b4423', 'resolution': '#1a4a6e'
    };

    this.currentPlayData.timeline.forEach((item, index) => {
      const marker = document.createElement('div');
      marker.className = 'timeline-marker';
      marker.style.left = `${(index / (total - 1)) * 100}%`;
      marker.dataset.index = index;

      const narrativeType = item.narrativeType || this.inferNarrativeType(index, total);
      marker.style.backgroundColor = narrativeTypes[narrativeType] || '#3d2914';
      marker.title = `第${item.act}幕第${item.scene}场 - ${narrativeType}`;

      marker.addEventListener('click', () => {
        this.animationController.goToScene(index);
      });
      timelineMarkers.appendChild(marker);
    });

    document.getElementById('timelineStart').textContent = `第${this.currentPlayData.timeline[0].act}幕`;
    document.getElementById('timelineEnd').textContent = `第${this.currentPlayData.timeline[total-1].act}幕`;
    document.getElementById('timelineSlider').value = 0;
  }

  inferNarrativeType(index, total) {
    const p = index / total;
    if (p < 0.2) return 'exposition';
    if (p < 0.5) return 'rising_action';
    if (p < 0.7) return 'climax';
    if (p < 0.9) return 'falling_action';
    return 'resolution';
  }

  updateNarrativeArc() {
    const arcContainer = document.getElementById('narrativeArc');
    if (!this.spatialNarrativeData || !this.spatialNarrativeData.narrativeArc) {
      arcContainer.innerHTML = '<p class="placeholder">选择戏剧后查看叙事弧线</p>';
      return;
    }
    const { phases, keyMoments } = this.spatialNarrativeData.narrativeArc;
    const phaseNames = {
      exposition: '序幕', rising_action: '上升', climax: '高潮',
      falling_action: '下降', resolution: '结局'
    };
    const phaseColors = {
      exposition: '#4a235a', rising_action: '#1e5631',
      climax: '#8b0000', falling_action: '#6b4423', resolution: '#1a4a6e'
    };

    let html = '<div class="narrative-arc-bar">';
    phases.forEach(phase => {
      const width = ((phase.endIndex - phase.startIndex + 1) /
        (this.currentPlayData.totalScenes || 1)) * 100;
      html += `<div class="arc-phase" style="width:${width}%;background:${phaseColors[phase.type] || '#888'}" 
        title="${phaseNames[phase.type]}: 第${phase.startIndex+1}-${phase.endIndex+1}场">
        <span class="arc-label">${phaseNames[phase.type]}</span>
      </div>`;
    });
    html += '</div>';

    if (keyMoments && keyMoments.length > 0) {
      html += '<div class="key-moments">';
      keyMoments.slice(0, 5).forEach(km => {
        html += `<div class="key-moment">🎯 ${km.description || km.type}</div>`;
      });
      html += '</div>';
    }

    arcContainer.innerHTML = html;
  }

  updateVariantInfo() {
    const variantContainer = document.getElementById('variantInfo');
    if (!this.spatialNarrativeData || !this.spatialNarrativeData.variantAnalysis) {
      variantContainer.innerHTML = '<p class="placeholder">选择戏剧后查看地名变体</p>';
      return;
    }
    const va = this.spatialNarrativeData.variantAnalysis;
    let html = `<div class="variant-summary">
      <span>变体提及: ${va.totalVariantMentions || 0}</span>
    </div>`;

    if (va.byType && Object.keys(va.byType).length > 0) {
      html += '<div class="variant-types">';
      Object.entries(va.byType).forEach(([type, count]) => {
        html += `<span class="variant-tag">${type}: ${count}</span>`;
      });
      html += '</div>';
    }

    if (va.byPeriod && Object.keys(va.byPeriod).length > 0) {
      html += '<div class="variant-periods">';
      Object.entries(va.byPeriod).forEach(([period, count]) => {
        html += `<span class="period-tag">${period}: ${count}</span>`;
      });
      html += '</div>';
    }

    variantContainer.innerHTML = html;
  }

  updateSceneInfo(timelineItem) {
    if (!timelineItem) return;
    document.getElementById('currentActScene').textContent = `第${timelineItem.act}幕 第${timelineItem.scene}场`;
    document.getElementById('currentLocation').textContent =
      timelineItem.location ? `📍 ${timelineItem.location.name_cn || timelineItem.location.name}` : '';
    document.getElementById('currentDescription').textContent = timelineItem.description || '';
    document.getElementById('currentSceneInfo').classList.add('fade-in');
    setTimeout(() => document.getElementById('currentSceneInfo').classList.remove('fade-in'), 300);
  }

  updateSceneDetails(timelineItem, index) {
    const sceneContent = document.getElementById('sceneContent');
    if (!timelineItem) {
      sceneContent.innerHTML = '<p class="placeholder">播放动画以查看场景详情</p>';
      return;
    }

    let locationHtml = '';
    if (timelineItem.location) {
      locationHtml = `
        <div class="scene-location">
          <span class="location-icon">📍</span>
          <div class="location-details">
            <div class="location-name">${timelineItem.location.name_cn || timelineItem.location.name}</div>
            <div class="location-coords">${timelineItem.location.country} · ${timelineItem.location.lat.toFixed(4)}, ${timelineItem.location.lng.toFixed(4)}</div>
          </div>
        </div>`;
    }

    const narrativeType = timelineItem.narrativeType || this.inferNarrativeType(index, this.currentPlayData.totalScenes);
    const narrativeNames = {
      exposition: '序幕', rising_action: '上升', climax: '高潮',
      falling_action: '下降', resolution: '结局'
    };

    sceneContent.innerHTML = `
      <div class="scene-header">
        <div class="scene-act">第${timelineItem.act}幕 第${timelineItem.scene}场</div>
        <div class="scene-title">场景 ${index + 1} / ${this.currentPlayData.timeline.length}</div>
      </div>
      <div class="scene-narrative-type">叙事阶段: ${narrativeNames[narrativeType] || narrativeType}</div>
      <p class="scene-description">${timelineItem.description}</p>
      ${locationHtml}
    `;

    document.querySelectorAll('.timeline-marker').forEach((marker, i) => {
      marker.classList.toggle('active', i === index);
    });
  }

  updateProgress(current, total) {
    document.getElementById('progressText').textContent = `${current} / ${total} 场景`;
    const percentage = total > 0 ? (current / total) * 100 : 0;
    document.getElementById('timelineProgressBar').style.width = percentage + '%';
    document.getElementById('timelineSlider').value = percentage;
  }

  updateRouteInfo() {
    const routeContent = document.getElementById('routeContent');
    if (!this.currentPlayData || !this.currentPlayData.timeline) {
      routeContent.innerHTML = '<p class="placeholder">播放动画以查看空间移动轨迹</p>';
      return;
    }
    const routes = this.animationController.getRouteInfo();
    if (routes.length === 0) {
      routeContent.innerHTML = '<p class="placeholder">该戏剧没有场景切换</p>';
      return;
    }
    let totalDistance = 0;
    routes.forEach(route => { totalDistance += route.distance; });

    const routesHtml = routes.slice(0, 10).map(route => `
      <div class="route-item">
        <span>${route.from.name_cn || route.from.name}</span>
        <span class="route-arrow">→</span>
        <span>${route.to.name_cn || route.to.name}</span>
        <span class="route-distance">${route.distance.toFixed(0)}km</span>
      </div>
    `).join('');

    routeContent.innerHTML = `
      <div style="margin-bottom: 0.75rem; padding: 0.5rem; background: rgba(212,175,55,0.2); border-radius: 6px; text-align: center;">
        <strong>总移动距离: ${totalDistance.toFixed(0)} km</strong> · ${routes.length}次场景切换
      </div>
      ${routesHtml}
      ${routes.length > 10 ? `<p class="placeholder">...还有${routes.length - 10}条路线</p>` : ''}
    `;
  }

  handlePlay() {
    if (!this.currentPlayData) { alert('请先选择一部戏剧'); return; }
    if (this.animationController.isPaused) {
      this.animationController.resume();
    } else {
      this.animationController.play();
    }
  }

  handlePause() {
    this.animationController.pause();
  }

  handleReset() {
    this.animationController.reset();
    this.resetUI();
  }

  resetUI() {
    document.getElementById('currentActScene').textContent = '等待开始...';
    document.getElementById('currentLocation').textContent = '';
    document.getElementById('currentDescription').textContent = '';
    document.getElementById('progressText').textContent = '0 / 0 场景';
    document.getElementById('timelineProgressBar').style.width = '0%';
    document.getElementById('timelineSlider').value = 0;
    document.getElementById('sceneContent').innerHTML = '<p class="placeholder">播放动画以查看场景详情</p>';
    document.querySelectorAll('.timeline-marker').forEach(m => m.classList.remove('active'));
  }

  onAnimationComplete() {
    document.getElementById('currentActScene').textContent = '播放完成！';
  }

  handleLocationClick(location) {
    const index = this.currentPlayData.timeline.findIndex(t =>
      t.location && t.location.name === location.name
    );
    if (index >= 0) this.animationController.goToScene(index);
  }

  async handleAnalyzeText() {
    const text = document.getElementById('nlpText').value.trim();
    const resultsDiv = document.getElementById('nlpResults');
    if (!text) {
      resultsDiv.innerHTML = '<p class="placeholder">请输入要分析的文本</p>';
      return;
    }
    resultsDiv.innerHTML = '<p class="placeholder"><span class="loading"></span> 正在分析...</p>';
    try {
      const response = await fetch('/api/gis/extract/places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, includeNetwork: true })
      });
      const result = await response.json();

      if (result.success && result.data.mentions && result.data.mentions.length > 0) {
        let variantHtml = '';
        if (result.data.variantAnalysis && result.data.variantAnalysis.parsedVariants) {
          const pv = result.data.variantAnalysis.parsedVariants;
          if (pv.length > 0) {
            variantHtml = `<div class="variant-info">
              <strong>地名变体:</strong>
              ${pv.map(v => `<span class="variant-tag">${v.matched} → ${v.canonical} (${v.type})</span>`).join('')}
            </div>`;
          }
        }

        resultsDiv.innerHTML = `
          <p style="margin-bottom:0.5rem;font-size:0.85rem;color:var(--medium-brown)">
            共提取到 <strong>${result.data.mentions.length}</strong> 处地名提及
          </p>
          ${variantHtml}
          ${result.data.mentions.map(m => `
            <div class="nlp-result-item">
              <div class="nlp-result-location">
                ${m.location.name_cn || m.location.name}
                <span style="font-weight:normal;color:var(--medium-brown)">(${m.location.country})</span>
              </div>
              ${m.context ? `<div class="nlp-result-context">"${m.context}"</div>` : ''}
              <span class="nlp-result-confidence">置信度: ${(m.confidence * 100).toFixed(0)}%</span>
            </div>
          `).join('')}
        `;

        if (result.data.uniqueLocations && result.data.uniqueLocations.length > 0) {
          const heatmapLocs = result.data.uniqueLocations.map(loc => ({
            ...loc.location,
            mention_count: loc.count
          }));
          this.mapRenderer.setLocations(heatmapLocs);
        }
      } else {
        resultsDiv.innerHTML = '<p class="placeholder">未识别到任何已知地名</p>';
      }
    } catch (error) {
      console.error('分析文本失败:', error);
      resultsDiv.innerHTML = '<p class="placeholder">分析失败，请重试</p>';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new ShakespeareGeoViz();
});
