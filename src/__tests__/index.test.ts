import { describe, it, expect } from 'vitest'
import app from '../index'
import packageJson from '../../package.json'

describe('Sharp API', () => {
  describe('GET / route', () => {
    it('should return service information', async () => {
      const res = await app.request('/', {
        method: 'GET'
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data.name).toBe(packageJson.name)
      expect(data.version).toBe(packageJson.version)
      expect(data.description).toBe(packageJson.description)
      expect(data.status).toBe('operational')
      expect(data).toHaveProperty('endpoints')
      expect(data).toHaveProperty('supportedFormats')
      expect(data).toHaveProperty('technologies')
    })
  })

  // Create a minimal valid 1x1 pixel PNG buffer (transparent)
  const testImageBuffer = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00,
    0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
  ])

  describe('Main /sharp route', () => {
    it('should return error for missing image', async () => {
      const formData = new FormData()
      formData.append('operations', JSON.stringify({ resize: { width: 100 } }))

      const res = await app.request('/sharp', {
        method: 'POST',
        body: formData
      })
      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toBe('No image file provided')
    })

    it('should return error for missing operations', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')

      const res = await app.request('/sharp', {
        method: 'POST',
        body: formData
      })
      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toBe('No operations specified')
    })

    it('should process image with resize operation', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')
      formData.append('operations', JSON.stringify({
        resize: { width: 100, height: 100 },
        format: 'jpeg'
      }))

      const res = await app.request('/sharp', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/jpeg')
    })
  })

  describe('/sharp/metadata route', () => {
    it('should return metadata for image', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')

      const res = await app.request('/sharp/metadata', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data).toHaveProperty('width')
      expect(data).toHaveProperty('height')
      expect(data).toHaveProperty('format')
    })
  })

  describe('/sharp/resize route', () => {
    it('should resize image', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')
      formData.append('options', JSON.stringify({ width: 50, height: 50 }))

      const res = await app.request('/sharp/resize', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/jpeg')
    })
  })

  describe('/sharp/rotate route', () => {
    it('should rotate image', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')
      formData.append('angle', '90')

      const res = await app.request('/sharp/rotate', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/jpeg')
    })
  })

  describe('/sharp/blur route', () => {
    it('should blur image', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')
      formData.append('sigma', '1.5')

      const res = await app.request('/sharp/blur', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/jpeg')
    })
  })

  describe('/sharp/stats route', () => {
    it('should return image stats', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')

      const res = await app.request('/sharp/stats', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      const data = await res.json()
      expect(data).toHaveProperty('channels')
      expect(data).toHaveProperty('isOpaque')
    })
  })

  describe('/sharp/compress route', () => {
    it('should compress image with default quality', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')

      const res = await app.request('/sharp/compress', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/png')
    })

    it('should compress image with specified quality', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')
      formData.append('quality', '50')

      const res = await app.request('/sharp/compress', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/png')
    })

    it('should return error for invalid quality', async () => {
      const formData = new FormData()
      formData.append('image', new Blob([testImageBuffer]), 'test.png')
      formData.append('quality', '150')

      const res = await app.request('/sharp/compress', {
        method: 'POST',
        body: formData
      })

      expect(res.status).toBe(400)
      const data = await res.json()
      expect(data.error).toBe('Quality must be between 1 and 100')
    })
  })
})
