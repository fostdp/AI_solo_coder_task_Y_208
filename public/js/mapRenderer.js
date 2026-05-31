class MapRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    if (!CanvasRenderingContext2D.prototype.roundRect) {
      CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
        if (typeof r === 'number') r = [r, r, r, r];
        this.beginPath();
        this.moveTo(x + r[0], y);
        this.arcTo(x + w, y, x + w, y + h, r[1]);
        this.arcTo(x + w, y + h, x, y + h, r[2]);
        this.arcTo(x, y + h, x, y, r[3]);
        this.arcTo(x, y, x + w, y, r[0]);
        this.closePath();
        return this;
      };
    }
    this.width = 0;
    this.height = 0;

    this.mapBounds = {
      minLat: 28,
      maxLat: 62,
      minLng: -12,
      maxLng: 38
    };

    this.locations = [];
    this.visitedLocations = new Set();
    this.currentLocation = null;
    this.paths = [];
    this.showPaths = true;
    this.showHeatmap = false;
    this.heatmapData = [];

    this.animationProgress = 0;
    this.animatingPath = null;

    this.tooltip = document.getElementById('tooltip');
    this.hoveredLocation = null;

    this.mapData = null;
    this.parchmentTexture = null;
    this.decorativeFrame = true;

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseleave', () => this.hideTooltip());
    this.canvas.addEventListener('click', (e) => this.handleClick(e));

    this.onLocationClick = null;
  }

  resize() {
    const wrapper = this.canvas.parentElement;
    const rect = wrapper.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.parchmentTexture = null;
    this.render();
  }

  latLngToXY(lat, lng) {
    const x = ((lng - this.mapBounds.minLng) / (this.mapBounds.maxLng - this.mapBounds.minLng)) * this.width;
    const y = ((this.mapBounds.maxLat - lat) / (this.mapBounds.maxLat - this.mapBounds.minLat)) * this.height;
    return { x, y };
  }

  xyToLatLng(x, y) {
    const lng = (x / this.width) * (this.mapBounds.maxLng - this.mapBounds.minLng) + this.mapBounds.minLng;
    const lat = this.mapBounds.maxLat - (y / this.height) * (this.mapBounds.maxLat - this.mapBounds.minLat);
    return { lat, lng };
  }

  setLocations(locations) {
    this.locations = locations;
    this.render();
  }

  setMapData(mapData) {
    this.mapData = mapData;
    if (mapData && mapData.locations) {
      this.locations = mapData.locations;
    }
    this.render();
  }

  setVisitedLocations(locations) {
    this.visitedLocations = new Set(locations.map(l => l.name));
    this.render();
  }

  setCurrentLocation(location) {
    this.currentLocation = location;
    this.render();
  }

  setPaths(paths) {
    this.paths = paths;
    this.render();
  }

  setHeatmapData(data) {
    this.heatmapData = data;
    this.showHeatmap = data && data.length > 0;
    this.render();
  }

  animatePath(from, to, duration = 1500) {
    return new Promise((resolve) => {
      this.animatingPath = { from, to, startTime: Date.now(), duration };
      const animate = () => {
        if (!this.animatingPath) { resolve(); return; }
        const elapsed = Date.now() - this.animatingPath.startTime;
        this.animationProgress = Math.min(elapsed / duration, 1);
        this.render();
        if (this.animationProgress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.animatingPath = null;
          resolve();
        }
      };
      animate();
    });
  }

  clearAnimation() {
    this.animatingPath = null;
    this.animationProgress = 0;
    this.render();
  }

  reset() {
    this.visitedLocations.clear();
    this.currentLocation = null;
    this.paths = [];
    this.animatingPath = null;
    this.animationProgress = 0;
    this.heatmapData = [];
    this.showHeatmap = false;
    this.render();
  }

  render() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    this.drawParchmentBackground();
    this.drawMapOutline();
    this.drawSea();
    this.drawCountries();
    this.drawRivers();
    this.drawMountains();
    this.drawHeatmap();
    this.drawCities();
    this.drawPaths();
    this.drawAnimatingPath();
    this.drawLocationMarkers();
    this.drawCompass();
    this.drawScaleBar();
    this.drawTitleCartouche();

    if (this.animatingPath || this.currentLocation) {
      requestAnimationFrame(() => this.render());
    }
  }

  drawParchmentBackground() {
    if (!this.parchmentTexture) {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = this.width;
      offCanvas.height = this.height;
      const offCtx = offCanvas.getContext('2d');

      const gradient = offCtx.createRadialGradient(
        this.width / 2, this.height / 2, 0,
        this.width / 2, this.height / 2, Math.max(this.width, this.height) / 1.4
      );
      gradient.addColorStop(0, '#f5e6d3');
      gradient.addColorStop(0.4, '#ead4b8');
      gradient.addColorStop(0.8, '#d4c4a8');
      gradient.addColorStop(1, '#c4b498');
      offCtx.fillStyle = gradient;
      offCtx.fillRect(0, 0, this.width, this.height);

      offCtx.globalAlpha = 0.04;
      for (let i = 0; i < 200; i++) {
        const x = Math.random() * this.width;
        const y = Math.random() * this.height;
        const radius = Math.random() * 25 + 5;
        offCtx.beginPath();
        offCtx.arc(x, y, radius, 0, Math.PI * 2);
        offCtx.fillStyle = i % 2 === 0 ? '#3d2914' : '#8b7355';
        offCtx.fill();
      }
      offCtx.globalAlpha = 1;

      offCtx.globalAlpha = 0.02;
      for (let y = 0; y < this.height; y += 3) {
        offCtx.beginPath();
        offCtx.moveTo(0, y);
        offCtx.lineTo(this.width, y);
        offCtx.strokeStyle = '#3d2914';
        offCtx.lineWidth = 0.5;
        offCtx.stroke();
      }
      offCtx.globalAlpha = 1;

      this.parchmentTexture = offCanvas;
    }
    this.ctx.drawImage(this.parchmentTexture, 0, 0);
  }

  drawMapOutline() {
    if (!this.decorativeFrame) return;

    this.ctx.strokeStyle = '#6b4423';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(8, 8, this.width - 16, this.height - 16);

    this.ctx.strokeStyle = '#d4af37';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(14, 14, this.width - 28, this.height - 28);

    this.ctx.strokeStyle = '#6b4423';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(18, 18, this.width - 36, this.height - 36);

    const cornerSize = 20;
    const corners = [
      [18, 18], [this.width - 18, 18],
      [18, this.height - 18], [this.width - 18, this.height - 18]
    ];
    corners.forEach(([cx, cy]) => {
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, cornerSize / 2, 0, Math.PI * 2);
      this.ctx.fillStyle = '#d4af37';
      this.ctx.fill();
      this.ctx.strokeStyle = '#6b4423';
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, cornerSize / 4, 0, Math.PI * 2);
      this.ctx.fillStyle = '#8b0000';
      this.ctx.fill();
    });
  }

  drawSea() {
    this.ctx.fillStyle = 'rgba(26, 74, 110, 0.08)';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawCountries() {
    const countries = this.getEuropeCountries();
    countries.forEach(country => {
      const points = country.points.map(p => this.latLngToXY(p.lat, p.lng));
      this.ctx.beginPath();
      this.ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cpx = (prev.x + curr.x) / 2;
        const cpy = (prev.y + curr.y) / 2;
        this.ctx.quadraticCurveTo(prev.x, prev.y, cpx, cpy);
      }
      this.ctx.closePath();

      const gradient = this.ctx.createLinearGradient(0, 0, this.width, this.height);
      gradient.addColorStop(0, '#e0d0b4');
      gradient.addColorStop(0.5, '#d4c4a8');
      gradient.addColorStop(1, '#c8b89c');
      this.ctx.fillStyle = gradient;
      this.ctx.fill();

      this.ctx.strokeStyle = '#8b7355';
      this.ctx.lineWidth = 1.2;
      this.ctx.stroke();

      if (country.label) {
        const center = this.latLngToXY(country.labelLat, country.labelLng);
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(61, 41, 20, 0.3)';
        this.ctx.font = `italic bold ${country.labelSize || 11}px Cinzel`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(country.label.toUpperCase(), center.x, center.y);
        this.ctx.restore();
      }
    });
  }

  getEuropeCountries() {
    return [
      {
        name: 'Italy', label: 'ITALIA', labelLat: 42, labelLng: 12, labelSize: 13,
        points: [
          {lat:47.1,lng:9.5},{lat:46.5,lng:10.5},{lat:45.8,lng:13.5},{lat:45.0,lng:14.0},
          {lat:44.0,lng:14.5},{lat:42.5,lng:14.2},{lat:41.0,lng:17.0},{lat:39.5,lng:17.8},
          {lat:38.0,lng:15.5},{lat:37.0,lng:15.0},{lat:36.5,lng:13.0},{lat:38.0,lng:12.5},
          {lat:39.5,lng:11.0},{lat:41.5,lng:9.5},{lat:43.5,lng:9.8},{lat:45.0,lng:8.5},
          {lat:46.0,lng:8.8},{lat:47.1,lng:9.5}
        ]
      },
      {
        name: 'France', label: 'GALLIA', labelLat: 46, labelLng: 2,
        points: [
          {lat:51.1,lng:2.5},{lat:50.5,lng:4.5},{lat:48.5,lng:7.5},{lat:45.8,lng:7.0},
          {lat:43.5,lng:9.5},{lat:42.5,lng:3.0},{lat:43.0,lng:-1.0},{lat:45.0,lng:-2.0},
          {lat:48.0,lng:-5.0},{lat:49.5,lng:-3.0},{lat:51.1,lng:2.5}
        ]
      },
      {
        name: 'Spain', label: 'HISPANIA', labelLat: 40, labelLng: -4,
        points: [
          {lat:43.8,lng:-3.0},{lat:43.0,lng:0.5},{lat:40.5,lng:0.5},{lat:38.0,lng:-0.5},
          {lat:36.5,lng:-3.0},{lat:37.0,lng:-7.0},{lat:40.0,lng:-9.0},{lat:43.0,lng:-9.5},
          {lat:43.8,lng:-3.0}
        ]
      },
      {
        name: 'England', label: 'ANGLIA', labelLat: 52.5, labelLng: -1,
        points: [
          {lat:55.8,lng:-2.0},{lat:54.5,lng:-0.5},{lat:52.5,lng:1.5},{lat:50.5,lng:0.5},
          {lat:50.0,lng:-5.0},{lat:52.0,lng:-6.0},{lat:54.5,lng:-5.0},{lat:55.8,lng:-2.0}
        ]
      },
      {
        name: 'Scotland', label: 'SCOTIA', labelLat: 57, labelLng: -4,
        points: [
          {lat:58.5,lng:-5.5},{lat:57.0,lng:-2.0},{lat:55.8,lng:-2.0},{lat:55.8,lng:-5.0},
          {lat:57.0,lng:-6.5},{lat:58.5,lng:-5.5}
        ]
      },
      {
        name: 'Denmark', label: 'DANIA', labelLat: 56, labelLng: 10,
        points: [
          {lat:57.8,lng:8.5},{lat:57.0,lng:10.0},{lat:55.5,lng:11.0},{lat:54.5,lng:10.5},
          {lat:54.8,lng:8.8},{lat:56.0,lng:8.0},{lat:57.8,lng:8.5}
        ]
      },
      {
        name: 'Germany', label: 'GERMANIA', labelLat: 51, labelLng: 10,
        points: [
          {lat:55.0,lng:8.0},{lat:54.0,lng:14.0},{lat:51.0,lng:15.0},{lat:48.0,lng:13.5},
          {lat:47.5,lng:10.5},{lat:49.0,lng:6.0},{lat:52.0,lng:5.5},{lat:55.0,lng:8.0}
        ]
      },
      {
        name: 'Greece', label: 'GRAECIA', labelLat: 38, labelLng: 22,
        points: [
          {lat:41.0,lng:19.5},{lat:40.5,lng:23.0},{lat:38.0,lng:25.0},{lat:35.0,lng:26.0},
          {lat:34.5,lng:23.5},{lat:36.0,lng:21.0},{lat:38.0,lng:20.0},{lat:41.0,lng:19.5}
        ]
      },
      {
        name: 'Egypt', label: 'AEGYPTUS', labelLat: 30, labelLng: 30,
        points: [
          {lat:31.5,lng:25.0},{lat:31.5,lng:34.0},{lat:29.5,lng:34.5},{lat:28.0,lng:33.0},
          {lat:28.0,lng:27.0},{lat:29.5,lng:25.5},{lat:31.5,lng:25.0}
        ]
      },
      {
        name: 'Austria', label: 'AUSTRIA', labelLat: 47.5, labelLng: 14,
        points: [
          {lat:49.0,lng:13.0},{lat:48.0,lng:17.0},{lat:46.5,lng:16.5},{lat:46.0,lng:13.8},
          {lat:47.0,lng:10.5},{lat:49.0,lng:13.0}
        ]
      },
      {
        name: 'Turkey', label: 'TURCIA', labelLat: 39, labelLng: 32,
        points: [
          {lat:42.0,lng:26.0},{lat:41.0,lng:30.0},{lat:39.0,lng:36.0},{lat:36.5,lng:36.0},
          {lat:36.0,lng:28.0},{lat:37.0,lng:26.0},{lat:40.0,lng:26.0},{lat:42.0,lng:26.0}
        ]
      }
    ];
  }

  drawRivers() {
    const rivers = [
      { name: 'Thames', points: [{lat:51.5,lng:-0.5},{lat:51.8,lng:0.5}] },
      { name: 'Seine', points: [{lat:48.9,lng:1.5},{lat:49.0,lng:2.5}] },
      { name: 'Tiber', points: [{lat:42.0,lng:12.0},{lat:41.9,lng:12.5}] },
      { name: 'Po', points: [{lat:44.9,lng:8.5},{lat:45.0,lng:12.0}] },
      { name: 'Danube', points: [{lat:48.2,lng:16.4},{lat:48.0,lng:19.0},{lat:47.5,lng:21.0}] },
      { name: 'Rhine', points: [{lat:50.9,lng:7.0},{lat:51.3,lng:6.2}] }
    ];
    rivers.forEach(river => {
      const pts = river.points.map(p => this.latLngToXY(p.lat, p.lng));
      this.ctx.beginPath();
      this.ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        this.ctx.lineTo(pts[i].x, pts[i].y);
      }
      this.ctx.strokeStyle = 'rgba(26, 74, 110, 0.3)';
      this.ctx.lineWidth = 1.5;
      this.ctx.setLineDash([]);
      this.ctx.stroke();
    });
  }

  drawMountains() {
    const ranges = [
      { label: 'Alpes', lat: 46.5, lng: 9, symbol: '▲' },
      { label: 'Appenninus', lat: 43.0, lng: 11.5, symbol: '▲' },
      { label: 'Pyrenaei', lat: 42.5, lng: 0, symbol: '▲' }
    ];
    ranges.forEach(range => {
      const pos = this.latLngToXY(range.lat, range.lng);
      this.ctx.fillStyle = 'rgba(107, 68, 35, 0.25)';
      this.ctx.font = '10px Cinzel';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(range.label, pos.x, pos.y + 12);
      this.ctx.fillStyle = 'rgba(107, 68, 35, 0.15)';
      this.ctx.font = '14px serif';
      this.ctx.fillText('⛰', pos.x, pos.y);
    });
  }

  drawHeatmap() {
    if (!this.showHeatmap || this.heatmapData.length === 0) return;
    this.heatmapData.forEach(loc => {
      const pos = this.latLngToXY(loc.lat, loc.lng);
      const intensity = loc.intensity || loc.sceneCount || 1;
      const radius = Math.max(20, Math.min(60, intensity * 8));
      const gradient = this.ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, radius);
      const alpha = Math.min(0.4, intensity * 0.06);
      gradient.addColorStop(0, `rgba(139, 0, 0, ${alpha})`);
      gradient.addColorStop(0.5, `rgba(212, 175, 55, ${alpha * 0.5})`);
      gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      this.ctx.fillStyle = gradient;
      this.ctx.fill();
    });
  }

  drawCities() {
    this.locations.forEach(location => {
      const pos = this.latLngToXY(location.lat, location.lng);
      const radius = this.getMarkerRadius(location);
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, radius + 3, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(212, 175, 55, 0.15)';
      this.ctx.fill();
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      if (this.visitedLocations.has(location.name)) {
        this.ctx.fillStyle = '#d4af37';
      } else {
        this.ctx.fillStyle = '#a67c52';
      }
      this.ctx.fill();
      this.ctx.strokeStyle = '#3d2914';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();

      if (location.mention_count > 2 || location.sceneCount > 2) {
        this.ctx.fillStyle = 'rgba(61, 41, 20, 0.65)';
        this.ctx.font = '9px Noto Serif SC';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(location.name_cn || location.name, pos.x, pos.y + radius + 12);
      }
    });
  }

  getMarkerRadius(location) {
    const baseRadius = 4;
    const maxRadius = 12;
    const count = location.mention_count || location.sceneCount || 0;
    const normalized = Math.min(count / 10, 1);
    return baseRadius + normalized * (maxRadius - baseRadius);
  }

  drawPaths() {
    if (!this.showPaths || this.paths.length < 2) return;
    this.ctx.setLineDash([]);
    for (let i = 0; i < this.paths.length - 1; i++) {
      const from = this.paths[i];
      const to = this.paths[i + 1];
      if (!from || !to) continue;
      const fromPos = this.latLngToXY(from.lat, from.lng);
      const toPos = this.latLngToXY(to.lat, to.lng);

      const gradient = this.ctx.createLinearGradient(fromPos.x, fromPos.y, toPos.x, toPos.y);
      gradient.addColorStop(0, 'rgba(212, 175, 55, 0.5)');
      gradient.addColorStop(1, 'rgba(139, 0, 0, 0.5)');
      this.ctx.strokeStyle = gradient;
      this.ctx.lineWidth = 2;
      this.drawCurvedPath(fromPos, toPos);

      const midX = (fromPos.x + toPos.x) / 2;
      const midY = (fromPos.y + toPos.y) / 2;
      const dx = toPos.x - fromPos.x;
      const dy = toPos.y - fromPos.y;
      const angle = Math.atan2(dy, dx);
      this.ctx.beginPath();
      this.ctx.moveTo(midX + 6 * Math.cos(angle), midY + 6 * Math.sin(angle));
      this.ctx.lineTo(midX - 4 * Math.cos(angle) + 4 * Math.cos(angle + Math.PI/2),
                       midY - 4 * Math.sin(angle) + 4 * Math.sin(angle + Math.PI/2));
      this.ctx.lineTo(midX - 4 * Math.cos(angle) - 4 * Math.cos(angle + Math.PI/2),
                       midY - 4 * Math.sin(angle) - 4 * Math.sin(angle + Math.PI/2));
      this.ctx.closePath();
      this.ctx.fillStyle = 'rgba(139, 0, 0, 0.6)';
      this.ctx.fill();
    }
  }

  drawCurvedPath(from, to) {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const offset = dist * 0.15;
    const perpX = -dy / dist * offset;
    const perpY = dx / dist * offset;
    this.ctx.beginPath();
    this.ctx.moveTo(from.x, from.y);
    this.ctx.quadraticCurveTo(midX + perpX, midY + perpY, to.x, to.y);
    this.ctx.stroke();
  }

  drawAnimatingPath() {
    if (!this.animatingPath) return;
    const { from, to } = this.animatingPath;
    const progress = this.animationProgress;
    const fromPos = this.latLngToXY(from.lat, from.lng);
    const toPos = this.latLngToXY(to.lat, to.lng);
    const midX = (fromPos.x + toPos.x) / 2;
    const midY = (fromPos.y + toPos.y) / 2;
    const dx = toPos.x - fromPos.x;
    const dy = toPos.y - fromPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const offset = dist * 0.15;
    const perpX = -dy / dist * offset;
    const perpY = dx / dist * offset;
    const cpX = midX + perpX;
    const cpY = midY + perpY;

    this.ctx.strokeStyle = 'rgba(139, 0, 0, 0.7)';
    this.ctx.lineWidth = 3;
    this.ctx.setLineDash([]);
    this.ctx.beginPath();
    this.ctx.moveTo(fromPos.x, fromPos.y);
    const t = progress;
    const x = (1-t)*(1-t)*fromPos.x + 2*(1-t)*t*cpX + t*t*toPos.x;
    const y = (1-t)*(1-t)*fromPos.y + 2*(1-t)*t*cpY + t*t*toPos.y;
    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    const time = Date.now() / 1000;
    const pulse = 1 + Math.sin(time * 4) * 0.15;
    for (let i = 3; i > 0; i--) {
      this.ctx.beginPath();
      this.ctx.arc(x, y, (8 + i * 8) * pulse, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(139, 0, 0, ${0.08 * i})`;
      this.ctx.fill();
    }
    this.ctx.beginPath();
    this.ctx.arc(x, y, 8 * pulse, 0, Math.PI * 2);
    this.ctx.fillStyle = '#8b0000';
    this.ctx.fill();
    this.ctx.strokeStyle = '#d4af37';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(x, y, 3, 0, Math.PI * 2);
    this.ctx.fillStyle = '#f4e4bc';
    this.ctx.fill();
  }

  drawLocationMarkers() {
    this.locations.forEach(location => {
      const pos = this.latLngToXY(location.lat, location.lng);
      const isCurrent = this.currentLocation && this.currentLocation.name === location.name;
      const isVisited = this.visitedLocations.has(location.name);
      if (isCurrent) {
        this.drawCurrentLocationMarker(pos, location);
      } else if (isVisited) {
        this.drawVisitedLocationMarker(pos, location);
      }
    });
  }

  drawCurrentLocationMarker(pos, location) {
    const time = Date.now() / 1000;
    const pulse = 1 + Math.sin(time * 3) * 0.1;
    for (let i = 3; i > 0; i--) {
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, (15 + i * 10) * pulse, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(139, 0, 0, ${0.1 * i})`;
      this.ctx.fill();
    }
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, 12 * pulse, 0, Math.PI * 2);
    this.ctx.fillStyle = '#8b0000';
    this.ctx.fill();
    this.ctx.strokeStyle = '#d4af37';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, 6 * pulse, 0, Math.PI * 2);
    this.ctx.fillStyle = '#f4e4bc';
    this.ctx.fill();

    this.ctx.fillStyle = '#3d2914';
    this.ctx.font = 'bold 11px Noto Serif SC';
    this.ctx.textAlign = 'center';
    const labelText = location.name_cn ? `${location.name_cn} (${location.name})` : location.name;
    const bgWidth = this.ctx.measureText(labelText).width + 16;
    const bgHeight = 22;
    this.ctx.fillStyle = 'rgba(61, 41, 20, 0.9)';
    this.ctx.beginPath();
    this.ctx.roundRect(pos.x - bgWidth/2, pos.y - 48, bgWidth, bgHeight, 4);
    this.ctx.fill();
    this.ctx.fillStyle = '#d4af37';
    this.ctx.fillText(labelText, pos.x, pos.y - 33);
    if (location.country) {
      this.ctx.fillStyle = '#f5e6d3';
      this.ctx.font = '9px Noto Serif SC';
      this.ctx.fillText(location.country, pos.x, pos.y - 20);
    }
  }

  drawVisitedLocationMarker(pos, location) {
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
    this.ctx.fillStyle = '#d4af37';
    this.ctx.fill();
    this.ctx.strokeStyle = '#6b4423';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
    this.ctx.fillStyle = '#6b4423';
    this.ctx.fill();
  }

  drawCompass() {
    const cx = this.width - 55;
    const cy = 55;
    const radius = 28;
    this.ctx.save();
    this.ctx.translate(cx, cy);

    this.ctx.beginPath();
    this.ctx.arc(0, 0, radius + 4, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(245, 230, 211, 0.85)';
    this.ctx.fill();
    this.ctx.strokeStyle = '#6b4423';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const inner = i % 4 === 0 ? radius - 10 : i % 2 === 0 ? radius - 6 : radius - 3;
      this.ctx.beginPath();
      this.ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      this.ctx.lineTo(Math.cos(angle) * (radius - 1), Math.sin(angle) * (radius - 1));
      this.ctx.strokeStyle = i % 4 === 0 ? '#3d2914' : '#8b7355';
      this.ctx.lineWidth = i % 4 === 0 ? 2 : 1;
      this.ctx.stroke();
    }

    this.ctx.beginPath();
    this.ctx.moveTo(0, -radius + 8);
    this.ctx.lineTo(-6, 0);
    this.ctx.lineTo(0, radius - 8);
    this.ctx.lineTo(6, 0);
    this.ctx.closePath();
    this.ctx.fillStyle = '#8b0000';
    this.ctx.fill();
    this.ctx.strokeStyle = '#3d2914';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    this.ctx.fillStyle = '#3d2914';
    this.ctx.font = 'bold 11px Cinzel';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('N', 0, -radius - 8);
    this.ctx.fillText('S', 0, radius + 9);
    this.ctx.fillText('E', radius + 9, 0);
    this.ctx.fillText('W', -radius - 9, 0);

    this.ctx.restore();
  }

  drawScaleBar() {
    const x = 30;
    const y = this.height - 35;
    const width = 100;
    this.ctx.fillStyle = '#3d2914';
    this.ctx.fillRect(x, y, width, 6);
    this.ctx.fillStyle = '#f5e6d3';
    this.ctx.fillRect(x + width/4, y, width/4, 6);
    this.ctx.fillRect(x + width*3/4, y, width/4, 6);
    this.ctx.strokeStyle = '#3d2914';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, width, 6);
    this.ctx.fillStyle = '#3d2914';
    this.ctx.font = '9px Cinzel';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('0', x, y + 16);
    this.ctx.fillText('500km', x + width/2, y + 16);
    this.ctx.fillText('1000km', x + width, y + 16);
  }

  drawTitleCartouche() {
    const cx = 100;
    const cy = this.height - 35;
    this.ctx.fillStyle = 'rgba(61, 41, 20, 0.6)';
    this.ctx.font = 'italic 9px Cinzel';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('Terra Europae · Anno Domini MDC', cx + 120, cy + 4);
  }

  handleMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let hovered = null;
    for (const location of this.locations) {
      const pos = this.latLngToXY(location.lat, location.lng);
      const distance = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
      const radius = this.getMarkerRadius(location) + 10;
      if (distance < radius) { hovered = location; break; }
    }
    this.hoveredLocation = hovered;
    if (hovered) {
      this.showTooltip(e, hovered);
      this.canvas.style.cursor = 'pointer';
    } else {
      this.hideTooltip();
      this.canvas.style.cursor = 'default';
    }
  }

  handleClick(e) {
    if (this.hoveredLocation && this.onLocationClick) {
      this.onLocationClick(this.hoveredLocation);
    }
  }

  showTooltip(e, location) {
    const tooltip = this.tooltip;
    const countryText = location.country ? `\n国家: ${location.country}` : '';
    const mentionText = location.mention_count ? `\n提及次数: ${location.mention_count}` : '';
    const sceneText = location.sceneCount ? `\n场景数: ${location.sceneCount}` : '';
    tooltip.innerHTML = `
      <strong>${location.name_cn || location.name}</strong>
      <br><small>${location.name}</small>
      ${countryText}${mentionText}${sceneText}
      <br><small>坐标: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}</small>
    `;
    tooltip.classList.add('visible');
    const tooltipRect = tooltip.getBoundingClientRect();
    const mapRect = this.canvas.parentElement.getBoundingClientRect();
    let left = e.clientX - mapRect.left + 15;
    let top = e.clientY - mapRect.top + 15;
    if (left + tooltipRect.width > mapRect.width - 10) left = e.clientX - mapRect.left - tooltipRect.width - 15;
    if (top + tooltipRect.height > mapRect.height - 10) top = e.clientY - mapRect.top - tooltipRect.height - 15;
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
  }

  hideTooltip() {
    this.tooltip.classList.remove('visible');
  }
}

window.MapRenderer = MapRenderer;
