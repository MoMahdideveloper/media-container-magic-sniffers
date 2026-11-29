# media-container-magic-sniffers

Zero-dependency JavaScript/ESM binary magic-byte sniffer for **ISOBMFF (`HEIC`, `HEIF`, `AVIF`, `AVIS`)**, **JPEG XL (`JXL`)**, **glTF 2.0 Binary (`.glb`)**, and **WebM / Matroska (`EBML`)**.

Browser `File.type` relies on the OS filename extension—meaning an iPhone `IMG_4021.HEIC` renamed to `.jpg`, or an animated `ftypavis` sequence named `.avif`, routinely crashes naive `<canvas>` pipelines unless you inspect the first 64 bytes first.

## Live Browser Media & 3D Tools (100% Local WebAssembly)

- **[HEICExport](https://heicexport.com/)** — Batch iPhone [HEIC to PNG](https://heicexport.com/), [HEIC to JPG](https://heicexport.com/heic-to-jpg/), [HEIF to JPG](https://heicexport.com/heif-to-jpg/), and [HEIC to PDF](https://heicexport.com/heic-to-pdf/) locally in your browser
- **[AVIFExport](https://avifexport.com/)** — Local [AVIF to PNG](https://avifexport.com/), [AVIF to JPG](https://avifexport.com/avif-to-jpg/), [AVIF to GIF](https://avifexport.com/avif-to-gif/), [AVIF to PDF](https://avifexport.com/avif-to-pdf/), and [JXL to JPG](https://avifexport.com/jxl-to-jpg/)
- **[GLBViewerOnline](https://glbvieweronline.com/)** — Inspect glTF 2.0 `.glb` draw calls & PBR textures, or export meshes via [GLB to STL](https://glbvieweronline.com/glb-to-stl/) and [GLB to OBJ](https://glbvieweronline.com/glb-to-obj/)
- **[WebMToMP3](https://webmtomp3.com/)** — Extract audio from WebM containers ([WebM to MP3](https://webmtomp3.com/)) locally in-browser
- **[ImageCompressorTo20KB](https://imagecompressorto20kb.com/)** — Exact byte-target compression ([20KB](https://imagecompressorto20kb.com/), [100KB](https://imagecompressorto20kb.com/compress-image-to-100kb/), [1MB](https://imagecompressorto20kb.com/compress-image-to-1mb/), [2MB](https://imagecompressorto20kb.com/compress-image-to-2mb/))

## Usage

```js
import { sniffMediaContainer } from './src/index.mjs';

const headerBytes = new Uint8Array(await file.slice(0, 128).arrayBuffer());
const info = sniffMediaContainer(headerBytes);
console.log(info);
// => { format: 'heic', mime: 'image/heic', majorBrand: 'heic', compatibleBrands: ['mif1', 'heic'] }
```

## Run Tests

```bash
npm test
```

## License

MIT
