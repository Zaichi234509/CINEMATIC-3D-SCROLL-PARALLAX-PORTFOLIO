export const sceneState = {
  progress: 0,
  reducedMotion: false,
};

export function setSceneProgress(progress: number) {
  sceneState.progress = Math.max(0, Math.min(1, progress));
  document.documentElement.style.setProperty('--scroll-progress', `${sceneState.progress * 100}%`);
}
