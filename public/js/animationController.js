class AnimationController {
  constructor(mapRenderer) {
    this.mapRenderer = mapRenderer;
    this.playData = null;
    this.currentSceneIndex = -1;
    this.isPlaying = false;
    this.isPaused = false;
    this.speed = 1;
    this.showPaths = true;
    this.animationTimeout = null;
    this.visitedLocations = [];
    this.movementPaths = [];

    this.onSceneChange = null;
    this.onProgress = null;
    this.onComplete = null;
  }

  setPlayData(playData) {
    this.playData = playData;
    this.currentSceneIndex = -1;
    this.visitedLocations = [];
    this.movementPaths = [];
    this.mapRenderer.reset();
  }

  setSpeed(speed) {
    this.speed = speed;
  }

  setShowPaths(show) {
    this.showPaths = show;
    this.mapRenderer.showPaths = show;
    this.mapRenderer.render();
  }

  async play() {
    if (!this.playData || !this.playData.timeline || this.playData.timeline.length === 0) return;

    this.isPlaying = true;
    this.isPaused = false;

    if (this.currentSceneIndex === -1) {
      this.currentSceneIndex = 0;
      await this.transitionToScene(0);
    }

    this.playNext();
  }

  playNext() {
    if (!this.isPlaying || this.isPaused) return;

    if (this.currentSceneIndex >= this.playData.timeline.length - 1) {
      this.isPlaying = false;
      if (this.onComplete) this.onComplete();
      return;
    }

    this.animationTimeout = setTimeout(async () => {
      this.currentSceneIndex++;
      await this.transitionToScene(this.currentSceneIndex);
      this.playNext();
    }, 2500 / this.speed);
  }

  pause() {
    this.isPaused = true;
    if (this.animationTimeout) {
      clearTimeout(this.animationTimeout);
      this.animationTimeout = null;
    }
  }

  resume() {
    if (!this.isPlaying) return;
    this.isPaused = false;
    this.playNext();
  }

  reset() {
    this.isPlaying = false;
    this.isPaused = false;
    this.currentSceneIndex = -1;
    this.visitedLocations = [];
    this.movementPaths = [];
    if (this.animationTimeout) {
      clearTimeout(this.animationTimeout);
      this.animationTimeout = null;
    }
    this.mapRenderer.reset();
  }

  async goToScene(index) {
    if (!this.playData || !this.playData.timeline) return;
    if (index < 0 || index >= this.playData.timeline.length) return;

    const wasPlaying = this.isPlaying && !this.isPaused;
    if (this.isPlaying) {
      this.pause();
    }

    if (index <= this.currentSceneIndex) {
      this.currentSceneIndex = -1;
      this.visitedLocations = [];
      this.movementPaths = [];
      this.mapRenderer.reset();
    }

    for (let i = Math.max(0, this.currentSceneIndex + 1); i <= index; i++) {
      await this.transitionToScene(i, true);
    }

    if (wasPlaying) {
      this.resume();
    }
  }

  async transitionToScene(index, instant = false) {
    const timeline = this.playData.timeline;
    if (index < 0 || index >= timeline.length) return;

    const scene = timeline[index];
    const location = scene.location;

    if (location) {
      const prevLocation = this.currentSceneIndex >= 0 && timeline[this.currentSceneIndex]
        ? timeline[this.currentSceneIndex].location
        : null;

      if (!instant && prevLocation && prevLocation.name !== location.name) {
        this.movementPaths.push(location);
        this.mapRenderer.setPaths(this.movementPaths);
        await this.mapRenderer.animatePath(prevLocation, location, 1200 / this.speed);
      } else if (instant) {
        this.movementPaths.push(location);
        this.mapRenderer.setPaths(this.movementPaths);
      }

      if (!this.visitedLocations.find(l => l.name === location.name)) {
        this.visitedLocations.push(location);
      }
      this.mapRenderer.setVisitedLocations(this.visitedLocations);
      this.mapRenderer.setCurrentLocation(location);
    }

    this.currentSceneIndex = index;

    if (this.onSceneChange) {
      this.onSceneChange(scene, index);
    }
    if (this.onProgress) {
      this.onProgress(index + 1, timeline.length);
    }
  }

  getRouteInfo() {
    const routes = [];
    if (!this.playData || !this.playData.timeline) return routes;

    for (let i = 1; i < this.playData.timeline.length; i++) {
      const prev = this.playData.timeline[i - 1].location;
      const curr = this.playData.timeline[i].location;
      if (prev && curr && prev.name !== curr.name) {
        routes.push({
          from: prev,
          to: curr,
          distance: this.calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng)
        });
      }
    }
    return routes;
  }

  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

window.AnimationController = AnimationController;
