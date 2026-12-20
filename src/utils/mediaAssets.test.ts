import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_UPLOADS_DIR = path.resolve(
  process.cwd(),
  'public/wp-content/uploads/2024/01'
);
const BUNDLED_MEDIA_DIR = path.resolve(process.cwd(), 'src/media');

function hasValidImageMagic(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true; // JPEG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return true; // PNG
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true; // WEBP
  }
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return true; // GIF
  return false;
}

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

describe('Studio image asset integrity & production sync', () => {
  it('keeps all original images intact in public/wp-content/uploads/2024/01', () => {
    const files = fs.readdirSync(PUBLIC_UPLOADS_DIR);
    assert.ok(files.length >= 394, `Expected >= 394 files, found ${files.length}`);
    for (const file of files) {
      const buf = fs.readFileSync(path.join(PUBLIC_UPLOADS_DIR, file));
      assert.ok(
        hasValidImageMagic(buf),
        `Invalid image file in public/: ${file}`
      );
    }
  });

  it('bundles all original and added studio images in src/media byte-for-byte', () => {
    const mediaFiles = fs.readdirSync(BUNDLED_MEDIA_DIR);
    assert.equal(mediaFiles.length, 238);

    // Key critical files explicitly reported on /varga-zsofia-2/ and other subpages
    for (const critical of [
      '1920w_1080h_5.jpg',
      'rajziskolazsof12.jpg',
      'varga_zsofia_alairas2.jpg',
      'rolam-para.jpg',
      '1920w_650h_9.jpg',
      '1920w_650h_10.jpg',
      '76.jpg',
      'sanyi1.jpg',
      'sanyi2.jpg',
      'muvterapiagy1.jpg',
      'kkvamt2.jpg',
      'kkvamt1.jpg',
      '20200228_192844.jpg',
      '20200229_184940.jpg',
      '20210423_195825.jpg',
      '20230602_162535.JPG',
      '20230609_152059.JPG',
      '20230708_174534.jpg',
      'IMG_20170811_161814.jpg',
      'IMG_20260417_152438.jpg',
      'IMG_20261106_175358.jpg',
      'IMG_20261121_180530.jpg',
      '20180224_204330.jpg',
      '20190621_163638.jpg',
      'IMG_20260710_163251.jpg',
      'IMG_20261010_201718.jpg',
      'IMG_20261010_201813.jpg',
      'IMG_20261106_173148.jpg',
      'IMG_20261210_171538.jpg',
      'IMG_20261113_193244.jpg',
      'IMG_20261128_173543.jpg',
      'P1030089.JPG',
      '20180303_195147.jpg',
      '20261112_165640.jpg',
      'IMG_20260911_144950.jpg',
      '20180427_174737.jpg',
      '20210219_165735.jpg',
      'IMG_20260710_163300.jpg',
      'IMG_20261120_174621.jpg',
      '20210708_153252.jpg',
      '16485584893822408974.jpeg',
    ]) {
      assert.ok(
        mediaFiles.includes(critical),
        `Missing critical original image in src/media/: ${critical}`
      );
    }

    for (const file of mediaFiles) {
      const bundledBuf = fs.readFileSync(path.join(BUNDLED_MEDIA_DIR, file));
      const publicBuf = fs.readFileSync(path.join(PUBLIC_UPLOADS_DIR, file));
      assert.ok(hasValidImageMagic(bundledBuf), `Invalid magic in src/media/${file}`);
      assert.equal(
        Buffer.compare(bundledBuf, publicBuf),
        0,
        `Byte mismatch between src/media/${file} and public/wp-content/uploads/2024/01/${file}`
      );
    }
  });

  it('resolves every referenced /wp-content/ image path across src/ to an existing local image', () => {
    const srcFiles = walkFiles(path.resolve(process.cwd(), 'src')).filter((f) =>
      /\.(ts|tsx|json|css)$/.test(f) && !f.endsWith('.test.ts')
    );
    const refs = new Set<string>();
    const re = /\/wp-content\/uploads\/2024\/01\/([^\s"'<>()\\,]+)/gi;
    for (const file of srcFiles) {
      const text = fs.readFileSync(file, 'utf8');
      for (const m of text.matchAll(re)) {
        refs.add(m[1]);
      }
    }
    assert.ok(refs.size >= 380, `Expected >= 380 image refs, found ${refs.size}`);
    const missing = [...refs].filter(
      (name) => !fs.existsSync(path.join(PUBLIC_UPLOADS_DIR, name))
    );
    assert.deepEqual(missing, []);
  });
});
