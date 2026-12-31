export function wheelPixels(event, element) {
  const { deltaMode, deltaX, deltaY } = event;
  if (deltaMode === 1) return [deltaX * 16, deltaY * 16];
  if (deltaMode === 2)
    return [deltaX * element.clientWidth, deltaY * element.clientHeight];
  return [deltaX, deltaY];
}

export function enableWheelPan(map) {
  const element = map.getContainer();

  function onWheel(event) {
    // Trackpad pinches arrive as Ctrl+wheel, which Leaflet handles as zoom.
    if (event.ctrlKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    map.panBy(wheelPixels(event, element), { animate: false });
  }

  element.addEventListener("wheel", onWheel, { capture: true, passive: false });
  return () => element.removeEventListener("wheel", onWheel, true);
}
