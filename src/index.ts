import { Hono } from 'hono'
import sharp from 'sharp'
import packageJson from '../package.json'

const app = new Hono()

// Health check and service info
app.get('/', (c) => {
  return c.json({
    name: packageJson.name,
    version: packageJson.version,
    description: packageJson.description,
    status: 'operational',
    endpoints: {
      main: 'POST /sharp - Combined image operations',
      metadata: 'POST /sharp/metadata - Get image metadata',
      resize: 'POST /sharp/resize - Resize images',
      rotate: 'POST /sharp/rotate - Rotate images',
      extract: 'POST /sharp/extract - Extract/crop regions',
      sharpen: 'POST /sharp/sharpen - Sharpen images',
      blur: 'POST /sharp/blur - Blur images',
      stats: 'POST /sharp/stats - Get image statistics',
      compress: 'POST /sharp/compress - Intelligent compression'
    },
    supportedFormats: {
      input: ['jpeg', 'png', 'webp', 'avif', 'tiff', 'gif', 'svg'],
      output: ['jpeg', 'png', 'webp', 'avif', 'tiff']
    },
    technologies: {
      framework: 'Hono.js',
      imageProcessing: 'Sharp',
      testing: 'Vitest',
      runtime: 'Node.js/Deno/Bun'
    },
    documentation: 'See README.md for detailed API documentation'
  })
})

// Main route for combined operations
app.post('/sharp', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    const operations = body.get('operations')
    if (!operations) {
      return c.json({ error: 'No operations specified' }, 400)
    }

    let ops: any
    try {
      ops = JSON.parse(operations as string)
    } catch {
      return c.json({ error: 'Invalid operations JSON' }, 400)
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer())

    // Get input format if not specified
    const inputMetadata = await sharp(buffer).metadata()
    const inputFormat = inputMetadata.format

    // Apply operations
    let processedImage = sharp(buffer)

    // Apply each operation in order
    if (ops.resize) {
      processedImage = processedImage.resize(ops.resize)
    }
    if (ops.rotate !== undefined) {
      processedImage = processedImage.rotate(ops.rotate.angle || ops.rotate, ops.rotate.options)
    }
    if (ops.extract) {
      processedImage = processedImage.extract(ops.extract)
    }
    if (ops.extend) {
      processedImage = processedImage.extend(ops.extend)
    }
    if (ops.sharpen) {
      processedImage = processedImage.sharpen(ops.sharpen)
    }
    if (ops.blur) {
      processedImage = processedImage.blur(ops.blur)
    }
    if (ops.composite) {
      processedImage = processedImage.composite(ops.composite)
    }

    // Apply format (use input format if not specified)
    const format = ops.format || inputFormat || 'jpeg'
    const quality = ops.quality || 80

    if (format === 'jpeg' || format === 'jpg') {
      const jpegOptions = ops.jpeg || {}
      processedImage = processedImage.jpeg({ quality, ...jpegOptions })
    } else if (format === 'png') {
      const pngOptions = ops.png || {}
      processedImage = processedImage.png({ ...pngOptions })
    } else if (format === 'webp') {
      const webpOptions = ops.webp || {}
      processedImage = processedImage.webp({ quality, ...webpOptions })
    } else if (format === 'avif') {
      const avifOptions = ops.avif || {}
      processedImage = processedImage.avif({ quality, ...avifOptions })
    } else if (format === 'tiff') {
      const tiffOptions = ops.tiff || {}
      processedImage = processedImage.tiff({ ...tiffOptions })
    }

    const outputBuffer = await processedImage.toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': `image/${format === 'jpg' ? 'jpeg' : format}`,
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error processing image:', error)
    return c.json({ error: 'Image processing failed' }, 500)
  }
})

// Metadata route
app.post('/sharp/metadata', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const metadata = await sharp(buffer).metadata()

    return c.json(metadata)
  } catch (error) {
    console.error('Error getting metadata:', error)
    return c.json({ error: 'Failed to get metadata' }, 500)
  }
})

// Resize route
app.post('/sharp/resize', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    const options = body.get('options')

    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    let resizeOptions: any = {}
    if (options) {
      try {
        resizeOptions = JSON.parse(options as string)
      } catch {
        return c.json({ error: 'Invalid options JSON' }, 400)
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const outputBuffer = await sharp(buffer).resize(resizeOptions).toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error resizing image:', error)
    return c.json({ error: 'Image resize failed' }, 500)
  }
})

// Rotate route
app.post('/sharp/rotate', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    const angle = body.get('angle')
    const options = body.get('options')

    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    const rotateAngle = angle ? parseInt(angle as string) : 0
    let rotateOptions: any = {}
    if (options) {
      try {
        rotateOptions = JSON.parse(options as string)
      } catch {
        return c.json({ error: 'Invalid options JSON' }, 400)
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const outputBuffer = await sharp(buffer).rotate(rotateAngle, rotateOptions).toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error rotating image:', error)
    return c.json({ error: 'Image rotate failed' }, 500)
  }
})

// Extract route
app.post('/sharp/extract', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    const options = body.get('options')

    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    if (!options) {
      return c.json({ error: 'No extract options provided' }, 400)
    }

    let extractOptions: any
    try {
      extractOptions = JSON.parse(options as string)
    } catch {
      return c.json({ error: 'Invalid options JSON' }, 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const outputBuffer = await sharp(buffer).extract(extractOptions).toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error extracting image:', error)
    return c.json({ error: 'Image extract failed' }, 500)
  }
})

// Sharpen route
app.post('/sharp/sharpen', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    const options = body.get('options')

    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    let sharpenOptions: any = {}
    if (options) {
      try {
        sharpenOptions = JSON.parse(options as string)
      } catch {
        return c.json({ error: 'Invalid options JSON' }, 400)
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const outputBuffer = await sharp(buffer).sharpen(sharpenOptions).toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error sharpening image:', error)
    return c.json({ error: 'Image sharpen failed' }, 500)
  }
})

// Blur route
app.post('/sharp/blur', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    const sigma = body.get('sigma')

    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    const blurSigma = sigma ? parseFloat(sigma as string) : 1

    const buffer = Buffer.from(await file.arrayBuffer())
    const outputBuffer = await sharp(buffer).blur(blurSigma).toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error blurring image:', error)
    return c.json({ error: 'Image blur failed' }, 500)
  }
})

// Stats route
app.post('/sharp/stats', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const stats = await sharp(buffer).stats()

    return c.json(stats)
  } catch (error) {
    console.error('Error getting stats:', error)
    return c.json({ error: 'Failed to get stats' }, 500)
  }
})

// Compress route - intelligent compression based on format
app.post('/sharp/compress', async (c) => {
  try {
    const body = await c.req.formData()
    const file = body.get('image') as File
    const qualityStr = body.get('quality')

    if (!file) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    const quality = qualityStr ? parseInt(qualityStr as string) : 80
    if (quality < 1 || quality > 100) {
      return c.json({ error: 'Quality must be between 1 and 100' }, 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    // Get input metadata to determine format
    const metadata = await sharp(buffer).metadata()
    const inputFormat = metadata.format

    let processedImage = sharp(buffer)

    // Apply compression based on format
    if (inputFormat === 'jpeg') {
      processedImage = processedImage.jpeg({
        quality,
        progressive: true,
        mozjpeg: true
      })
    } else if (inputFormat === 'png') {
      // For PNG, use palette if colors are limited, otherwise high compression
      if (metadata.channels === 4 || (metadata.hasAlpha && metadata.hasAlpha)) {
        // Keep alpha channel with high compression
        processedImage = processedImage.png({
          compressionLevel: Math.max(6, Math.floor(quality / 10)),
          palette: false
        })
      } else {
        // No alpha, can use palette for better compression
        processedImage = processedImage.png({
          compressionLevel: Math.max(6, Math.floor(quality / 10)),
          palette: true,
          colours: Math.max(64, Math.floor(quality * 2.56)) // 80 quality -> 204 colors
        })
      }
    } else if (inputFormat === 'webp') {
      processedImage = processedImage.webp({
        quality,
        effort: 6
      })
    } else if (inputFormat === 'tiff') {
      processedImage = processedImage.tiff({
        compression: 'jpeg',
        quality
      })
    } else {
      // For other formats, convert to JPEG with compression
      processedImage = processedImage.jpeg({
        quality,
        progressive: true,
        mozjpeg: true
      })
    }

    const outputBuffer = await processedImage.toBuffer()

    return c.body(new Uint8Array(outputBuffer), 200, {
      'Content-Type': `image/${inputFormat === 'jpg' ? 'jpeg' : inputFormat}`,
      'Content-Disposition': 'inline'
    })
  } catch (error) {
    console.error('Error compressing image:', error)
    return c.json({ error: 'Image compression failed' }, 500)
  }
})

export default app
