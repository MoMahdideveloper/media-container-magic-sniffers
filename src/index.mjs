/**
 * Zero-dependency binary magic-byte & header sniffer for modern browser media containers:
 * - ISOBMFF (`ftyp` major/compatible brands: `heic`, `heix`, `mif1`, `avif`, `avis`)
 * - JPEG XL naked codestream (`0xFF 0x0A`) & ISOBMFF `JXL ` container
 * - glTF 2.0 Binary (`.glb` magic `0x46546C67`, version, JSON + BIN chunk lengths)
 * - WebM / Matroska EBML (`0x1A 0x45 0xDF 0xA3` + DocType `webm` / `matroska`)
 */

const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);
const AVIF_BRANDS = new Set(['avif', 'avis', 'avio']);

function toUint8(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  throw new TypeError('Expected Uint8Array or ArrayBuffer');
}

function ascii(bytes, start, len) {
  let out = '';
  for (let i = 0; i < len && start + i < bytes.byteLength; i++) {
    out += String.fromCharCode(bytes[start + i]);
  }
  return out;
}

/**
 * Sniff modern media/3D container format & structural metadata from the first 64–256 bytes.
 * Never trusts file extensions (e.g., iOS `.jpg` files that are actually `ftypheic`).
 * @param {Uint8Array | ArrayBuffer} input
 */
export function sniffMediaContainer(input) {
  const bytes = toUint8(input);
  if (bytes.byteLength < 4) {
    return { format: 'unknown', mime: 'application/octet-stream' };
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // 1. JPEG XL naked codestream (FF 0A) or ISOBMFF JXL container
  if (bytes[0] === 0xff && bytes[1] === 0x0a) {
    return { format: 'jxl', container: 'codestream', mime: 'image/jxl' };
  }
  if (
    bytes.byteLength >= 12 &&
    view.getUint32(0, false) === 0x0000000c &&
    ascii(bytes, 4, 4) === 'JXL ' &&
    view.getUint32(8, false) === 0x0d0a870a
  ) {
    return { format: 'jxl', container: 'isobmff', mime: 'image/jxl' };
  }

  // 2. ISOBMFF ftyp box (HEIC / HEIF / AVIF / AVIS)
  if (bytes.byteLength >= 16 && ascii(bytes, 4, 4) === 'ftyp') {
    const boxSize = Math.min(bytes.byteLength, view.getUint32(0, false) || bytes.byteLength);
    const majorBrand = ascii(bytes, 8, 4);
    const compatibleBrands = [];
    for (let pos = 16; pos + 4 <= boxSize && pos < 128; pos += 4) {
      compatibleBrands.push(ascii(bytes, pos, 4));
    }
    const allBrands = [majorBrand, ...compatibleBrands];
    if (allBrands.some((b) => AVIF_BRANDS.has(b))) {
      const animated = allBrands.includes('avis');
      return {
        format: animated ? 'avis' : 'avif',
        mime: animated ? 'image/avif-sequence' : 'image/avif',
        majorBrand,
        compatibleBrands,
        animated,
      };
    }
    if (allBrands.some((b) => HEIC_BRANDS.has(b))) {
      return {
        format: majorBrand === 'mif1' ? 'heif' : 'heic',
        mime: majorBrand === 'mif1' ? 'image/heif' : 'image/heic',
        majorBrand,
        compatibleBrands,
      };
    }
  }

  // 3. glTF 2.0 Binary (.glb): magic 'glTF' (0x46546C67 LE)
  if (bytes.byteLength >= 20 && view.getUint32(0, true) === 0x46546c67) {
    const version = view.getUint32(4, true);
    const declaredLength = view.getUint32(8, true);
    const firstChunkLength = view.getUint32(12, true);
    const firstChunkType = ascii(bytes, 16, 4);
    return {
      format: 'glb',
      mime: 'model/gltf-binary',
      version,
      declaredLength,
      jsonChunkBytes: firstChunkType === 'JSON' ? firstChunkLength : 0,
    };
  }

  // 4. WebM / Matroska EBML header (1A 45 DF A3)
  if (
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    const headerAscii = ascii(bytes, 0, Math.min(bytes.byteLength, 96)).toLowerCase();
    if (headerAscii.includes('webm')) {
      return { format: 'webm', mime: 'video/webm' };
    }
    return { format: 'mkv', mime: 'video/x-matroska' };
  }

  return { format: 'unknown', mime: 'application/octet-stream' };
}
