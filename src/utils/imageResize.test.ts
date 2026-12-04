import { resizeAvatarFile } from './imageResize';

describe('resizeAvatarFile', () => {
  test('rejeita arquivos que não são imagem com mensagem em pt-BR', async () => {
    const file = new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' });
    const result = await resizeAvatarFile(file);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/imagem/i);
    }
  });

  test('rejeita arquivos acima de 5 MB antes de processar', async () => {
    const bigBytes = new Uint8Array(5 * 1024 * 1024 + 10);
    const file = new File([bigBytes], 'foto-grande.png', { type: 'image/png' });
    const result = await resizeAvatarFile(file);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/5\s*MB/i);
    }
  });
});
