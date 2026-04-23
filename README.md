# AI 项目全生命周期管理平台

面向自动化设备集成公司的 MVP：覆盖销售商机、项目立项、研发设计、BOM、ERP mock、采购、现场调试、交付验收、复盘与 AI 记录。

## 技术栈

- Next.js App Router + TypeScript
- Tailwind CSS v4 + 自建基础组件
- React Hook Form + Zod
- Recharts
- DnD Kit
- Prisma ORM + SQLite

## 本地运行

```bash
npm.cmd install
npm.cmd run db:generate
npm.cmd run db:seed
npm.cmd run dev
```

当前工作区已完成本地 SQLite 建表和 seed。开发服务已在 `http://localhost:3000` 启动。

## 数据库说明

Prisma schema 位于 `prisma/schema.prisma`，初始化 SQL 位于 `prisma/migrations/20260419151000_init/migration.sql`。

本机 `prisma migrate dev` 在 schema engine 阶段返回空错误，因此本次初始化使用：

```bash
npx.cmd prisma migrate diff --from-empty --to-schema-datamodel prisma\schema.prisma --script
npx.cmd prisma db execute --schema prisma\schema.prisma --file prisma\migrations\20260419151000_init\migration.sql
```

后续如果迁移环境恢复正常，可以继续使用标准 Prisma migration 工作流。
