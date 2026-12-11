import { getFontEmbedCSS, toCanvas } from "html-to-image";
import { jsPDF } from "jspdf";
import { makeZip } from "@/lib/zip";

/** Every exported page is the 4:3 reader page at this size, drawn at 2× (2400×1800). */
const W = 1200;
const H = 900;

export type Progress = (done: number, total: number) => void;

/**
 * Rasterize each [data-pdf-page] node (Flipbook's off-screen copy of the book). Rendering in the
 * browser keeps Chinese fonts right without embedding a CJK font. Pages are drawn one at a time and
 * handed to `handle` straight away, so a phone never holds more than one full-size canvas.
 */
async function eachPage(root: HTMLElement, onProgress: Progress | undefined, handle: (canvas: HTMLCanvasElement, i: number) => Promise<void> | void) {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-pdf-page]"));
  const fontEmbedCSS = await getFontEmbedCSS(root).catch(() => undefined);
  onProgress?.(0, nodes.length);
  for (let i = 0; i < nodes.length; i++) {
    const canvas = await toCanvas(nodes[i], { width: W, height: H, pixelRatio: 2, backgroundColor: "#ffffff", fontEmbedCSS });
    await handle(canvas, i);
    canvas.width = canvas.height = 0; // let Safari free the bitmap now rather than at GC
    onProgress?.(i + 1, nodes.length);
  }
  return nodes.length;
}

function canvasToJpeg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("图片生成失败"))), "image/jpeg", 0.92),
  );
}

/** Name of page i in a book of `total` pages: cover, numbered pages, then the dedication page. */
export function pageFileName(i: number, total: number) {
  const n = String(i).padStart(2, "0");
  if (i === 0) return `${n}-封面.jpg`;
  if (i === total - 1) return `${n}-完.jpg`;
  return `${n}-第${i}页.jpg`;
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the download (and iOS's preview sheet) time to read the blob before freeing it.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** One landscape PDF page per book page. */
export async function exportBookPdf(root: HTMLElement, title: string, onProgress?: Progress) {
  const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [W, H], hotfixes: ["px_scaling"] });
  await eachPage(root, onProgress, (canvas, i) => {
    if (i > 0) pdf.addPage([W, H], "landscape");
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, W, H);
  });
  pdf.save(`${title}.pdf`);
}

/** Every page as a 2400×1800 JPEG, the same picture-and-text layout as on screen. */
export async function renderBookImages(root: HTMLElement, onProgress?: Progress): Promise<File[]> {
  const blobs: Blob[] = [];
  const total = await eachPage(root, onProgress, async (canvas) => {
    blobs.push(await canvasToJpeg(canvas));
  });
  return blobs.map((b, i) => new File([b], pageFileName(i, total), { type: "image/jpeg" }));
}

/** All page images in one ZIP download. */
export async function downloadImagesZip(files: File[], title: string) {
  saveBlob(await makeZip(files.map((f) => ({ name: f.name, data: f }))), `${title}-图片.zip`);
}
