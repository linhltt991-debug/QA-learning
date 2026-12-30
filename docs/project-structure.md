# Cấu trúc thư mục

```text
QA-learning/
├── AGENTS.md / CLAUDE.md        # Quy tắc chung (≤ 40 dòng); CLAUDE.md chỉ trỏ về AGENTS.md
├── .claude/skills/<skill>/      # SKILL.md (≤ 40 dòng) + references/ (chi tiết) + assets/ (template)
├── docs/                        # Tài liệu tham chiếu, được link từ AGENTS.md
├── src/
│   ├── pages/                   # Page Object: <name>.page.ts, kế thừa BasePage
│   ├── api/                     # Gọi REST API để chuẩn bị / dọn dữ liệu: <name>.api.ts
│   ├── fixtures/index.ts        # test/expect mở rộng, đăng ký Page Object, guestState
│   ├── data/                    # Test data không nhạy cảm, hàm sinh dữ liệu
│   └── utils/env.ts             # Đọc .env, chọn môi trường, đường dẫn file phiên
├── tests/
│   ├── auth.setup.ts            # Đăng nhập Shop Manager, lưu .auth/
│   └── e2e/<feature>/*.spec.ts  # Spec theo feature: auth, admin, cart, checkout...
├── qa/
│   ├── explore/                 # Feature map (skill test-explore)
│   ├── build/                   # File tạm: nháp YAML, TC_*.xlsx, AUTO_*.md — upload Drive rồi xóa, không commit
│   └── bug-reports/ · test-runs/  # Output của skill exe-testing
├── scripts/
│   ├── build_testcase.py        # build: nháp → Excel theo template · coverage: Sheets + spec → độ phủ
│   ├── py.mjs                   # Chạy Python trong .venv; --setup tạo .venv
│   ├── snapshot.ts              # ARIA snapshot + screenshot 1 trang
│   └── check-doc-length.mjs     # Kiểm tra tài liệu agent ≤ 40 dòng
├── playwright.config.ts         # Project setup + chromium; lọc @smoke khi TEST_ENV=prod
├── eslint.config.mjs · tsconfig.json · requirements.txt (openpyxl, PyYAML)
└── .env.example                 # Mẫu biến môi trường (.env thật bị gitignore)
```

## Ví dụ có sẵn để tham khảo
- Page Object: `src/pages/my-account.page.ts`, `src/pages/admin-dashboard.page.ts`
- Spec: `tests/e2e/auth/login.spec.ts` (khách), `tests/e2e/admin/dashboard.spec.ts` (đã đăng nhập)
- Tài liệu QA: `qa/explore/login.md`; test case `TC_login_v1.1`, `TC_admin-dashboard_v1.1` trên Drive test-manual

## Sinh tự động — không commit
`node_modules/` · `.venv/` · `.auth/` · `test-results/` · `playwright-report/` · `qa/explore/snapshots/` · `qa/build/`
