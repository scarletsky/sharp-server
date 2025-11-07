# 产品需求文档 (PRD)

## 项目概述

本项目是一个服务端应用，专注于图片处理服务。客户端可以通过上传图片并提供处理参数，服务器使用 Sharp 库对图片进行处理，并将处理后的图片返回给客户端。该项目旨在提供高效、灵活的图片处理 API，支持多种处理方式。

## 目标用户

- 前端开发者：需要后端 API 来处理用户上传的图片。
- 应用开发者：构建需要动态图片处理的 Web 应用。
- 内容管理系统：需要批量或实时图片优化的平台。

## 功能需求

### 核心功能

1. **图片上传**
   - 支持多种图片格式（如 JPEG, PNG, WebP 等）。
   - 通过 HTTP POST 请求接收图片文件。

2. **图片处理**
   - 使用 Sharp 库进行图片处理。
   - 支持根据客户端参数动态调整处理方式，包括但不限于：
     - 尺寸调整（resize）。
     - 格式转换（format conversion）。
     - 质量压缩（quality compression）。
     - 裁剪（crop）。
     - 水印添加（watermark）。
     - 其他 Sharp 支持的变换。

3. **参数配置**
   - 客户端通过请求参数指定处理选项。
   - 参数应灵活，支持组合使用。

4. **结果返回**
   - 处理完成后，将图片返回给客户端。
   - 支持流式返回以优化性能。

### API 端点

#### 主路由
- **POST /sharp**: 接收图片文件和处理参数 JSON，支持组合多个 Sharp 操作。参数格式：
  ```json
  {
    "resize": ResizeOptions,
    "rotate": RotateOptions,
    "extract": ExtractOptions,
    "sharpen": SharpenOptions,
    "blur": number,
    "composite": CompositeOptions,
    "format": "jpeg" | "png" | "webp" | "avif" | "tiff", // 可选，默认保持输入格式
    "quality": number,
    "jpeg": JpegOptions,
    "png": PngOptions,
    "webp": WebpOptions,
    "avif": AvifOptions,
    "tiff": TiffOptions,
    // 其他 Sharp 选项...
  }
  ```

#### 子路由
- **POST /sharp/metadata**: 接收图片文件，返回 Sharp metadata JSON
- **POST /sharp/resize**: 接收图片文件和 resize 参数，返回处理后图片
- **POST /sharp/rotate**: 接收图片文件和 rotate 参数，返回处理后图片
- **POST /sharp/extract**: 接收图片文件和 extract 参数，返回处理后图片
- **POST /sharp/extend**: 接收图片文件和 extend 参数，返回处理后图片
- **POST /sharp/composite**: 接收图片文件、composite 参数和 overlay 图片，返回处理后图片
- **POST /sharp/sharpen**: 接收图片文件和 sharpen 参数，返回处理后图片
- **POST /sharp/blur**: 接收图片文件和 blur 参数，返回处理后图片
- **POST /sharp/stats**: 接收图片文件，返回 Sharp stats JSON
- **POST /sharp/compress**: 接收图片文件和 quality 参数，自动检测格式并进行体积压缩，返回压缩后图片

## 非功能需求

### 性能
- 高并发处理能力。
- 快速响应时间（目标 < 1s 对于标准图片）。

### 安全性
- 输入验证：防止恶意文件上传。
- 文件大小限制。
- 防止路径遍历攻击。

### 可扩展性
- 模块化设计，便于添加新处理功能。
- 支持未来运行时扩展。

### 兼容性
- 当前支持 Node.js 运行时。
- 未来支持 Deno 和 Bun 运行时。

### 质量保证
- **单元测试**: 覆盖核心功能，包括图片上传、处理逻辑、参数解析和错误处理。
- **测试框架**: 使用 Vitest，确保跨运行时兼容性。
- **测试覆盖率**: 目标 > 80%。

## 技术栈

- **框架**: Hono.js (轻量级 Web 框架，支持多种运行时)
- **图片处理库**: Sharp
- **包管理**: pnpm
- **版本控制**: Git
- **运行时**: Node.js (当前)，Deno/Bun (未来)

## 未来计划

- 支持 Deno 运行时。
- 支持 Bun 运行时。
- 添加更多高级图片处理功能（如 AI 增强、批量处理）。
- 集成缓存机制以提升性能。
- 添加日志和监控功能。

## 风险与假设

- 假设 Sharp 库在目标运行时中可用。
- 风险：运行时兼容性问题，需要前期测试。
