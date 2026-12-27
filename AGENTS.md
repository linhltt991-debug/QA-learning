# AGENTS.md — QA Automation cho site E-Commerce (hoctest)

Repo kiểm thử site WooCommerce bằng **Playwright + TypeScript** theo mô hình Page Object.

## Tài liệu cần đọc
- [docs/environments.md](docs/environments.md) — môi trường, tài khoản, cấu hình
- [docs/project-structure.md](docs/project-structure.md) — cấu trúc thư mục
- [docs/commands.md](docs/commands.md) — cài đặt và các lệnh
- [docs/coding-conventions.md](docs/coding-conventions.md) — quy ước code
- [docs/workflow.md](docs/workflow.md) — quy trình QA, mã định danh, git, DoD
- [docs/google-drive.md](docs/google-drive.md) — nơi phát hành output của skill

## Luồng chuẩn
[test-explore](.claude/skills/test-explore/SKILL.md) → [test-manual](.claude/skills/test-manual/SKILL.md) → [test-automation](.claude/skills/test-automation/SKILL.md) → [exe-testing](.claude/skills/exe-testing/SKILL.md)

## Quy tắc bắt buộc

### Bảo mật & dữ liệu
- Không ghi mật khẩu/secret vào code, tài liệu, log, commit — chỉ đọc từ `.env` qua `src/utils/env.ts`.
- Không tạo/sửa/xóa dữ liệu trên Prod; test thay đổi dữ liệu chỉ chạy trên Dev.

### Code & test
- Selector chỉ nằm trong Page Object; spec dùng fixture từ `src/fixtures`.
- Không `waitForTimeout`/sleep cứng; dùng auto-wait và web-first assertion `await expect(...)`.
- Mỗi test độc lập, có mã TC + tag `@smoke`/`@regression`; tự tạo và tự dọn dữ liệu (tiền tố `qa_`).

### Ngôn ngữ & tài liệu
- Code, tên file, biến: tiếng Anh. Tài liệu QA, tiêu đề test case: tiếng Việt.
- File `.md` trong `AGENTS.md`, `docs/`, `.claude/skills/` tối đa **40 dòng**; dài hơn thì tách file reference và link.

### Hoàn thành & báo cáo
- Trước khi báo hoàn thành: `npm run check` pass và test liên quan pass trên Dev.
- Output của skill phải upload lên đúng folder Google Drive.
- Chỉ ghi nhận điều đã kiểm chứng; báo cáo trung thực, không sửa assertion để test pass.
- Không commit/push khi chưa được yêu cầu.
