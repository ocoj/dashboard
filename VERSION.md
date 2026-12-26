# 版本号规则

## 格式

```
上游版本-zh
```

- `上游版本` = NetBird Dashboard 上游 release 版本号（不含 `v` 前缀），如 `2.90.4`
- `-zh` = 汉化分支后缀，固定不变

## 显示效果

侧栏底部显示：`v2.104.0.2-zh`（`v` 前缀由 `formatVersion()` 自动添加）

> ⚠️ **改动上游版本展示逻辑时必须回归这一项。**
> 上游 v2.94.0 新增的 `formatShortVersion()`（`src/components/VersionInfo.tsx`）
> 会裁掉非 `rc`/`alpha`/`beta` 的版本后缀，导致显示退化为 `v2.94.0`、丢掉 `-zh` 标识。
> 其 `PRERELEASE_LABEL` 正则必须包含 `zh`：
> ```ts
> const PRERELEASE_LABEL = /^(rc|alpha|beta|zh)[\w.]*$/i;
> ```

## 版本号来源

```
package.json          →  "version": "2.104.0.2"      # 上游版本；本地补丁再加 .N
next.config.js         →  pkg.version + "-zh"       # 构建时自动追加 -zh
VersionInfo.tsx        →  formatVersion() 加 v 前缀  # 显示为 v2.104.0.2-zh
```

> CI 会用 tag 名覆盖该值（`NEXT_PUBLIC_DASHBOARD_VERSION`）；
> 分支构建注入 `development`，因此发布必须打 tag。

## 变更规则（红线）

| 操作 | 方法 |
|------|------|
| 同步上游新版本 | 修改 `package.json` 中 `version` 字段为上游版本号（如 `2.98.0`） |
| 本地补丁迭代 | 在上游版本不变时，追加 `.N`，如 `2.90.4.1-zh` |
| 禁止行为 | ❌ 直接改 `next.config.js` 中的版本字符串 |
| 禁止行为 | ❌ 使用非数字版本号（如 `development`） |
| 禁止行为 | ❌ 修改 `-zh` 后缀 |

## 校验

`next.config.js` 在构建时自动校验 `package.json` 的 `version` 字段是否符合 `x.y.z` 或 `x.y.z.N` 格式（见 `VERSION_RE`）。不符合则构建失败。
