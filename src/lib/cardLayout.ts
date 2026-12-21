export function readCardSize(formData: FormData) {
  const v = String(formData.get("cardSize"));
  return ["sm", "md", "lg"].includes(v) ? v : "sm";
}

export function readImageFit(formData: FormData) {
  const v = String(formData.get("imageFit"));
  return ["contain", "cover"].includes(v) ? v : "contain";
}
