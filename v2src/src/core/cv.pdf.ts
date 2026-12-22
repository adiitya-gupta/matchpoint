import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export async function readPdf(buf: ArrayBuffer): Promise<string> {
  const pdf = await pdfjs.getDocument({ data: buf.slice(0) }).promise;
  let out = "";
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    let y: number | null = null;
    let line = "";
    for (const it of tc.items as any[]) {
      const yy = Math.round(it.transform[5]);
      if (y !== null && Math.abs(yy - y) > 3) { out += line.trim() + "\n"; line = ""; }
      y = yy;
      line += it.str + (it.hasEOL ? "\n" : " ");
    }
    out += line.trim() + "\n";
  }
  return out;
}
