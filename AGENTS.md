# AGENTS.md — QA Automation cho site E-Commerce (hoctest)

Repo kiểm thử site WooCommerce bằng **Playwright + TypeScript** theo mô hình Page Object.
Mọi agent phải đọc hết file này trước khi làm việc; chi tiết nằm trong các file được link.

## Môi trường → [docs/environments.md](docs/environments.md)
- **Dev** (mặc định): https://e-commerce-dev.hoctest.com/
- **Pro**: https://e-commerce.hoctest.com/ — chỉ chạy test `@smoke` read-only
- Tài khoản test: `linhltt991` · quyền **Shop Manager** · mật khẩu chỉ nằm trong `.env`
- Output của skill **phải** upload lên đúng folder Google Drive → [docs/google-drive.md](docs/google-drive.md)

## Cấu trúc → [docs/project-structure.md](docs/project-structure.md)
- `src/` Page Object, fixture, data, utils · `tests/e2e/<feature>/` spec · `tests/auth.setup.ts` đăng nhập
- `qa/` tài liệu QA: `explore/` · `bug-reports/` · `test-runs/` · `build/` (file tạm) — test case là Google Sheets trên Drive
- `.agents/skills/` skill cho agent · `docs/` tài liệu tham chiếu · `scripts/` công cụ

## Skills — đọc SKILL.md tương ứng trước khi làm task
| Task | Skill |
|------|-------|
| Khám phá site, ghi chức năng / luồng / locator | [test-explore](.agents/skills/test-explore/SKILL.md) |
| Thiết kế, viết test case thủ công | [test-manual](.agents/skills/test-manual/SKILL.md) |
| Viết / sửa script automation | [test-automation](.agents/skills/test-automation/SKILL.md) |
| Chạy test, phân tích lỗi, viết bug report | [exe-testing](.agents/skills/exe-testing/SKILL.md) |

Luồng chuẩn: explore → manual → automation → exe-testing ([docs/workflow.md](docs/workflow.md)).

## Quy tắc bắt buộc
1. Không ghi mật khẩu/secret vào code, tài liệu, log, commit — chỉ đọc từ `.env` qua `src/utils/env.ts`.
2. Không tạo/sửa/xóa dữ liệu trên Pro; test thay đổi dữ liệu chỉ chạy trên Dev.
3. Code, tên file, biến: tiếng Anh. Tài liệu QA, tiêu đề test case: tiếng Việt.
4. Selector chỉ nằm trong Page Object; spec dùng fixture từ `src/fixtures` ([docs/coding-conventions.md](docs/coding-conventions.md)).
5. Không `waitForTimeout`/sleep cứng; dùng auto-wait và web-first assertion `await expect(...)`.
6. Mỗi test độc lập, có mã TC + tag `@smoke`/`@regression`; tự tạo và tự dọn dữ liệu (tiền tố `qa_`).
7. File `.md` trong `AGENTS.md`, `docs/`, `.agents/` tối đa **40 dòng**; dài hơn thì tách file reference và link.
8. Trước khi báo hoàn thành: `npm run check` pass và test liên quan pass trên Dev.
9. Chỉ ghi nhận điều đã kiểm chứng; báo cáo trung thực, không sửa assertion để test pass.
10. Không commit/push khi chưa được yêu cầu; quy ước git trong [docs/workflow.md](docs/workflow.md).

## Lệnh nhanh → [docs/commands.md](docs/commands.md)
`npm ci` · `npx playwright install chromium` · `npm run tc:setup` · `cp .env.example .env` · `npm test` · `npm run tc:build -- <feature>`
