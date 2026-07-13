const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image could not be read")); };
    image.src = url;
  });

export const cropAvatarImage = async (file) => {
  const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
  if (!allowedTypes.has(file.type)) throw new Error("Use a PNG, JPG, WebP, or GIF image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Avatar images must be smaller than 5 MB.");
  if (file.type === "image/gif") return file;
  const image = await loadImage(file);
  const sourceSize = Math.min(image.naturalWidth, image.naturalHeight);
  const outputSize = Math.min(1024, sourceSize);
  const sourceX = Math.floor((image.naturalWidth - sourceSize) / 2);
  const sourceY = Math.floor((image.naturalHeight - sourceSize) / 2);
  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image crop is not supported in this browser");
  context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputSize, outputSize);
  const outputType = file.type === "image/png" ? "image/png" : "image/webp";
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, outputType, 0.88));
  if (!blob) throw new Error("Image crop failed");
  return new File([blob], `avatar.${outputType === "image/png" ? "png" : "webp"}`, { type: outputType });
};
