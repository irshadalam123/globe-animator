import * as THREE from "three";

const createAnimatedSVGTexture = (svgString: string) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const img = new Image();

  const dpr = window.devicePixelRatio || 1;
  const size = 512;

  canvas.width = size * dpr;
  canvas.height = size * dpr;
  ctx.scale(dpr, dpr);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.premultiplyAlpha = true;

  const svgBlob = new Blob([svgString], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(svgBlob);
  img.src = url;

  function update() {
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    texture.needsUpdate = true;
    requestAnimationFrame(update);
  }

  img.onload = () => update();

  return texture;
};

export default createAnimatedSVGTexture;
