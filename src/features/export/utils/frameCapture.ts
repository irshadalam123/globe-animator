export async function captureFrame(
  element: HTMLElement,
  frameIndex: number
): Promise<{ name: string; data: Uint8Array; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    try {
      const rect = element.getBoundingClientRect();
      const width = Math.floor(rect.width);
      const height = Math.floor(rect.height);

      if (width === 0 || height === 0) {
        reject(new Error("Element has zero dimensions"));
        return;
      }

      const frameNumber = String(frameIndex).padStart(4, "0");
      const name = `frame_${frameNumber}.png`;

      const svgElement = element.querySelector("svg");
      if (svgElement) {
        captureSVG(svgElement, width, height)
          .then((data) => resolve({ name, data, width, height }))
          .catch(reject);
      } else {
        html2canvas(element, width, height)
          .then((data) => resolve({ name, data, width, height }))
          .catch(reject);
      }
    } catch (error) {
      reject(error);
    }
  });
}

function captureSVG(
  svg: SVGElement,
  width: number,
  height: number
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      reject(new Error("Failed to get canvas context"));
      return;
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      canvasToUint8Array(canvas).then(resolve).catch(reject);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load SVG image"));
    };
    img.src = url;
  });
}

function html2canvas(
  element: HTMLElement,
  width: number,
  height: number
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      reject(new Error("Failed to get canvas context"));
      return;
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", width.toString());
    svg.setAttribute("height", height.toString());
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    const foreignObject = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "foreignObject"
    );
    foreignObject.setAttribute("width", "100%");
    foreignObject.setAttribute("height", "100%");

    const clonedElement = element.cloneNode(true) as HTMLElement;
    clonedElement.style.width = `${width}px`;
    clonedElement.style.height = `${height}px`;
    clonedElement.style.margin = "0";
    clonedElement.style.padding = "0";

    foreignObject.appendChild(clonedElement);
    svg.appendChild(foreignObject);

    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      canvasToUint8Array(canvas).then(resolve).catch(reject);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to render element"));
    };
    img.src = url;
  });
}

function canvasToUint8Array(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to create blob from canvas"));
          return;
        }
        blob.arrayBuffer().then((buffer) => {
          resolve(new Uint8Array(buffer));
        }).catch(reject);
      },
      "image/png"
    );
  });
}
