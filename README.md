# Sharp Server

基于 Hono.js 和 Sharp 的高性能图片处理 API 服务。支持多种图片操作，包括压缩、格式转换、尺寸调整、旋转等。设计用于跨运行时环境（Node.js、Deno、Bun）。

## 功能特性

- 🚀 **高性能**：基于 Sharp 和 libvips，处理速度极快
- 🔄 **跨运行时**：支持 Node.js、Deno 和 Bun
- 🎯 **智能压缩**：自动检测格式并应用最优压缩策略
- 🛠️ **丰富操作**：支持 resize、rotate、extract、sharpen、blur 等
- 📦 **轻量级**：基于 Web Standards，最小化依赖
- 🧪 **完整测试**：使用 Vitest 确保可靠性

## 快速开始

### 安装

```bash
# 克隆项目
git clone <repository-url>
cd sharp-server

# 安装依赖
pnpm install
```

### 运行

```bash
# 开发模式
pnpm dev

# 构建
pnpm build

# 生产运行
pnpm start

# 测试
pnpm test
```

服务将在 `http://localhost:3000` 启动。

访问 `GET /` 可查看服务状态和可用端点：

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

## API 文档

所有 API 都使用 `POST` 方法，请求体为 `FormData`，包含 `image` 字段（图片文件）和其他参数。

### 主路由：/sharp

支持组合多个图片处理操作。

**请求参数**：
- `image` (File): 图片文件
- `operations` (JSON string): 操作配置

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

**支持的操作**：
- `resize`: 尺寸调整
- `rotate`: 旋转
- `extract`: 裁剪
- `extend`: 扩展画布
- `sharpen`: 锐化
- `blur`: 模糊
- `composite`: 合成
- `format`: 输出格式 (可选，默认保持输入格式)
- `quality`: 质量 (1-100)
- 格式特定选项：`jpeg`, `png`, `webp`, `avif`, `tiff`

### 专用路由

#### 获取图片信息：/sharp/metadata

```javascript
const formData = new FormData()
formData.append('image', imageFile)

const response = await fetch('/sharp/metadata', {
  method: 'POST',
  body: formData
})
const metadata = await response.json()
```

**返回**：图片元数据（格式、尺寸、通道等）

#### 智能压缩：/sharp/compress

最简单的压缩接口，自动检测格式并应用最优策略。

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('quality', '80') // 可选，默认 80

const response = await fetch('/sharp/compress', {
  method: 'POST',
  body: formData
})
const compressedImage = await response.blob()
```

#### 尺寸调整：/sharp/resize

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

#### 旋转：/sharp/rotate

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('angle', '90')

fetch('/sharp/rotate', { method: 'POST', body: formData })
```

#### 裁剪：/sharp/extract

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

#### 锐化：/sharp/sharpen

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('options', JSON.stringify({
  sigma: 2
}))

fetch('/sharp/sharpen', { method: 'POST', body: formData })
```

#### 模糊：/sharp/blur

```javascript
const formData = new FormData()
formData.append('image', imageFile)
formData.append('sigma', '1.5')

fetch('/sharp/blur', { method: 'POST', body: formData })
```

#### 统计信息：/sharp/stats

```javascript
const formData = new FormData()
formData.append('image', imageFile)

const response = await fetch('/sharp/stats', {
  method: 'POST',
  body: formData
})
const stats = await response.json()
```

**返回**：像素统计信息（最小值、最大值、均值等）

## 支持的格式

- **输入**：JPEG, PNG, WebP, AVIF, TIFF, GIF, SVG
- **输出**：JPEG, PNG, WebP, AVIF, TIFF

## 压缩策略

### JPEG
- Progressive 编码
- MozJPEG 优化
- 可调节质量 (1-100)

### PNG
- 自适应压缩级别
- 智能调色板使用
- 透明度保持

### WebP
- 高 effort 优化
- 支持有损/无损

### AVIF
- 现代压缩算法
- 极高压缩比

## 错误处理

所有 API 都返回适当的 HTTP 状态码和错误信息：

- `400`: 请求参数错误
- `500`: 服务器内部错误

错误响应格式：
```json
{
  "error": "错误描述"
}
```

## 技术栈

- **框架**: [Hono.js](https://hono.dev/) - 轻量级 Web 框架
- **图片处理**: [Sharp](https://sharp.pixelplumbing.com/) - 高性能图片处理库
- **测试**: [Vitest](https://vitest.dev/) - 现代化测试框架
- **包管理**: [pnpm](https://pnpm.io/) - 高效包管理器
- **类型检查**: [TypeScript](https://www.typescriptlang.org/)

## 运行时支持

- ✅ Node.js (推荐)
- ✅ Deno
- ✅ Bun

## 开发

```bash
# 安装依赖
pnpm install

# 开发服务器
pnpm dev

# 运行测试
pnpm test

# 监听模式测试
pnpm test:watch

# 覆盖率报告
pnpm test:coverage

# 构建生产版本
pnpm build
```

## 部署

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

## 性能优化

- 使用流式处理避免内存溢出
- 支持并发请求处理
- 智能缓存和内存管理

## 安全考虑

- 输入验证和文件大小限制
- 防止路径遍历攻击
- 无信任输入的安全处理

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

请确保所有测试通过，并且代码符合项目的风格指南。
