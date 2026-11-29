import test from 'node:test';
import assert from 'node:assert/strict';
import { sniffMediaContainer } from '../src/index.mjs';

function makeFtyp(major, compat = []) {
  const size = 16 + compat.length * 4;
  const buf = new Uint8Array(size);
  const view = new DataView(buf.buffer);
  view.setUint32(0, size, false);
  buf.set([0x66, 0x74, 0x79, 0x70], 4); // 'ftyp'
  for (let i = 0; i < 4; i++) buf[8 + i] = major.charCodeAt(i);
  compat.forEach((b, idx) => {
    for (let i = 0; i < 4; i++) buf[16 + idx * 4 + i] = b.charCodeAt(i);
  });
  return buf;
}

test('sniffs HEIC, MIF1 HEIF, AVIF, and animated AVIS ISOBMFF containers', () => {
  const heic = sniffMediaContainer(makeFtyp('heic', ['mif1', 'heic']));
  assert.equal(heic.format, 'heic');
  assert.equal(heic.mime, 'image/heic');

  const avis = sniffMediaContainer(makeFtyp('avis', ['avif', 'mif1']));
  assert.equal(avis.format, 'avis');
  assert.equal(avis.animated, true);
});

test('sniffs JPEG XL codestream & ISOBMFF container', () => {
  assert.equal(sniffMediaContainer(new Uint8Array([0xff, 0x0a, 0x00, 0x01])).format, 'jxl');
  const jxlBox = new Uint8Array([
    0x00, 0x00, 0x00, 0x0c, 0x4a, 0x58, 0x4c, 0x20, 0x0d, 0x0a, 0x87, 0x0a,
  ]);
  assert.equal(sniffMediaContainer(jxlBox).container, 'isobmff');
});

test('sniffs glTF 2.0 Binary (.glb) and WebM EBML headers', () => {
  const glb = new Uint8Array(24);
  const gv = new DataView(glb.buffer);
  gv.setUint32(0, 0x46546c67, true);
  gv.setUint32(4, 2, true);
  gv.setUint32(8, 4096, true);
  gv.setUint32(12, 512, true);
  glb.set([0x4a, 0x53, 0x4f, 0x4e], 16); // 'JSON'
  const gInfo = sniffMediaContainer(glb);
  assert.equal(gInfo.format, 'glb');
  assert.equal(gInfo.version, 2);
  assert.equal(gInfo.jsonChunkBytes, 512);

  const webm = new Uint8Array([
    0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d,
  ]);
  assert.equal(sniffMediaContainer(webm).format, 'webm');
});
