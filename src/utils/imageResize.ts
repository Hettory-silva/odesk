import type { ActionResult } from '../types/odesk';

const MAX_INPUT_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION = 256;
const MAX_OUTPUT_CHARS = 140_000; // ~100 KB base64 payload

export async function resizeAvatarFile(file: File): Promise<ActionResult<string>> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Selecione um arquivo de imagem válido (PNG, JPG ou WebP).' };
  }
  if (file.size > MAX_INPUT_BYTES) {
    return { ok: false, error: 'A imagem deve ter no máximo 5 MB.' };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => {
      resolve({ ok: false, error: 'Não foi possível ler o arquivo de imagem.' });
    };
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => {
        resolve({ ok: false, error: 'Formato de imagem não suportado pelo navegador.' });
      };
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ ok: false, error: 'Não foi possível processar a imagem no navegador.' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.82;
        let output = canvas.toDataURL('image/jpeg', quality);
        while (output.length > MAX_OUTPUT_CHARS && quality > 0.35) {
          quality -= 0.12;
          output = canvas.toDataURL('image/jpeg', quality);
        }
        if (output.length > MAX_OUTPUT_CHARS) {
          resolve({ ok: false, error: 'A imagem ficou grande demais mesmo após compressão.' });
          return;
        }
        resolve({ ok: true, data: output });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
