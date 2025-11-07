# Sharp Server

A high-performance image processing API service built on Hono.js and Sharp. It supports operations such as compression, format conversion, resizing, rotation, and more, and is designed to run across Node.js, Deno, and Bun runtimes.

## Features

- 🚀 **High performance**: Powered by Sharp and libvips for extremely fast processing
- 🔄 **Cross-runtime**: Works consistently on Node.js, Deno, and Bun
- 🎯 **Smart compression**: Automatically detects formats and applies optimal strategies
- 🛠️ **Rich operations**: Resize, rotate, extract, sharpen, blur, and more
- 📦 **Lightweight**: Based on Web Standards with minimal dependencies
- 🧪 **Fully tested**: Reliability ensured with Vitest

## Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sharp-server

# Install dependencies
pnpm install
```

### Run

```bash
# Development mode
pnpm dev

# Build
pnpm build

# Production
pnpm start

# Tests
pnpm test
```

The server starts at `http://localhost:3000`.

Call `GET /` to view the service status and available endpoints:

```json
{
  "name": "sharp-server",
  "version": "1.0.0",
  "description": "Sharp image processing API server using Hono.js",
  "status": "operational",
  "endpoints": {
    "main": "POST /sharp - Combined image operations",
    "metadata": "POST /sharp/metadata - Get image metadata",
    "resize": "POST /sharp/resize - Resize images",
    "rotate": "POST /sharp/rotate - Rotate images",
    "extract": "POST /sharp/extract - Extract/crop regions",
    "sharpen": "POST /sharp/sharpen - Sharpen images",
    "blur": "POST /sharp/blur - Blur images",
    "stats": "POST /sharp/stats - Get image statistics",
    "compress": "POST /sharp/compress - Intelligent compression"
  },
  "supportedFormats": {
    "input": ["jpeg", "png", "webp", "avif", "tiff", "gif", "svg"],
    "output": ["jpeg", "png", "webp", "avif", "tiff"]
  },
  "technologies": {
    "framework": "Hono.js",
    "imageProcessing": "Sharp",
    "testing": "Vitest",
    "runtime": "Node.js/Deno/Bun"
  },
  "documentation": "See README.md for detailed API documentation"
}
```

## API Reference

All APIs use the `POST` method, and requests are sent as `FormData` with an `image` field (the file) plus any additional parameters.

### Primary Route: /sharp

Supports chaining multiple image operations.

**Parameters**:
- `image` (File): Input image file
- `operations` (JSON string): Operation configuration

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('operations', JSON.stringify({
  resize: { width: 800, height: 600 },
  format: 'webp',
  quality: 80,
  webp: { effort: 6 }
}))

fetch('/sharp', {
  method: 'POST',
  body: formData
})
```

**Supported operations**:
- `resize`: Adjust dimensions
- `rotate`: Rotate image
- `extract`: Crop region
- `extend`: Extend canvas
- `sharpen`: Sharpen image
- `blur`: Apply blur
- `composite`: Layer compositing
- `format`: Output format (optional, defaults to input format)
- `quality`: Output quality (1-100)
- Format-specific options: `jpeg`, `png`, `webp`, `avif`, `tiff`

### Dedicated Routes

#### Metadata: /sharp/metadata

```javascript
const formData = new FormData()
formData.append('image', imageFile)

const response = await fetch('/sharp/metadata', {
  method: 'POST',
  body: formData
})
const metadata = await response.json()
```

**Response**: Image metadata (format, dimensions, channels, etc.)

#### Smart Compression: /sharp/compress

The simplest compression endpoint. Automatically detects the format and applies the best strategy.

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('quality', '80') // Optional, defaults to 80

const response = await fetch('/sharp/compress', {
  method: 'POST',
  body: formData
})
const compressedImage = await response.blob()
```

#### Resize: /sharp/resize

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('options', JSON.stringify({
  width: 800,
  height: 600,
  fit: 'cover'
}))

fetch('/sharp/resize', { method: 'POST', body: formData })
```

#### Rotate: /sharp/rotate

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('angle', '90')

fetch('/sharp/rotate', { method: 'POST', body: formData })
```

#### Extract: /sharp/extract

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('options', JSON.stringify({
  left: 100,
  top: 50,
  width: 300,
  height: 200
}))

fetch('/sharp/extract', { method: 'POST', body: formData })
```

#### Sharpen: /sharp/sharpen

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('options', JSON.stringify({
  sigma: 2
}))

fetch('/sharp/sharpen', { method: 'POST', body: formData })
```

#### Blur: /sharp/blur

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('sigma', '1.5')

fetch('/sharp/blur', { method: 'POST', body: formData })
```

#### Statistics: /sharp/stats

```javascript
const formData = new FormData()
formData.append('image', imageFile)

const response = await fetch('/sharp/stats', {
  method: 'POST',
  body: formData
})
const stats = await response.json()
```

**Response**: Pixel statistics such as minimum, maximum, mean, etc.

## Supported Formats

- **Input**: JPEG, PNG, WebP, AVIF, TIFF, GIF, SVG
- **Output**: JPEG, PNG, WebP, AVIF, TIFF

## Compression Strategies

### JPEG
- Progressive encoding
- MozJPEG optimizations
- Adjustable quality (1-100)

### PNG
- Adaptive compression levels
- Smart palette usage
- Preserves transparency

### WebP
- High-effort optimization
- Supports lossy and lossless modes

### AVIF
- Modern compression algorithms
- Extremely high compression ratio

## Error Handling

All APIs return appropriate HTTP status codes and error messages:

- `400`: Invalid request parameters
- `500`: Internal server error

Error response format:

```json
{
  "error": "Error description"
}
```

## Tech Stack

- **Framework**: [Hono.js](https://hono.dev/) – Lightweight web framework
- **Image processing**: [Sharp](https://sharp.pixelplumbing.com/) – High-performance image library
- **Testing**: [Vitest](https://vitest.dev/) – Modern testing framework
- **Package manager**: [pnpm](https://pnpm.io/) – Efficient package manager
- **Type checking**: [TypeScript](https://www.typescriptlang.org/)

## Runtime Support

- ✅ Node.js (recommended)
- ✅ Deno
- ✅ Bun

## Development

```bash
# Install dependencies
pnpm install

# Development server
pnpm dev

# Run tests
pnpm test

# Watch mode tests
pnpm test:watch

# Coverage report
pnpm test:coverage

# Production build
pnpm build
```

## Deployment

### Node.js

```bash
pnpm build
pnpm start
```

### Deno

```bash
deno run --allow-net --allow-read src/server.ts
```

### Bun

```bash
bun run src/server.ts
```

## Performance Optimizations

- Stream-based processing to avoid memory spikes
- Concurrent request handling
- Smart caching and memory management

## Security Considerations

- Input validation and file size limits
- Protection against path traversal attacks
- Safe handling of untrusted input

## License

MIT License

## Contributing

Contributions via Issues and Pull Requests are welcome!

1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Please ensure all tests pass and the code follows the project's style guide.
