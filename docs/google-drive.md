# Google Drive — nơi phát hành output của skill

Folder gốc: [QA-learning](https://drive.google.com/drive/folders/1SOpinLVr0NLn_Z-QezXlN8MdNweGIc5H) (tài khoản connector có quyền Editor).
Upload qua connector **claude.ai Google Drive** (kiểm tra bằng `/mcp`). Test case: bản gốc là Google Sheets trên Drive,
file trong `qa/build/` chỉ là bản tạm — xóa sau khi upload. Output khác: bản gốc là file trong git.

| Skill | Folder ID trên Drive | File local | Tên trên Drive | Kiểu |
|-------|----------------------|------------|----------------|------|
| test-explore | `1lRGYsaqKGpphB18dVg9Rn4_4w9QfeC96` | `qa/explore/<feature>.md` | `EXP_<feature>_<YYYYMMDD>` | Google Docs |
| test-manual | `1kWiNS_1DCgVXtOVk2NOCtXCS6yFZq0Rc` | `qa/build/TC_<feature>_v<version>.xlsx` | `TC_<feature>_v<version>` | Google Sheets |
| test-automation | `1PqNFcFNJbDBJoxC_yBDjPbHqlDGe0c_9` | `qa/build/AUTO_<feature>.md` | `AUTO_<feature>_<YYYYMMDD>` | Google Docs |
| exe-testing | `1kGQ7gJFxMUjv8d1bp_o5xJfueHx0eb-O` | `qa/test-runs/<YYYYMMDD>-<env>.md` | `RUN_<YYYYMMDD>-<env>` | Google Docs |
| exe-testing | (cùng folder) | `qa/bug-reports/BUG-<...>.md` | `BUG-<YYYYMMDD>-<NN>` | Google Docs |

## Các bước upload
1. Hoàn thiện file local trước (build pass, tự review xong).
2. Tìm trùng: `search_files` với query `parentId = '<folder>' and title = '<tên>'`.
   Connector **không ghi đè được nội dung** → đã có thì: TC tăng `version` trong bản nháp rồi build lại;
   file khác thêm hậu tố `-2`, `-3`. Không xóa bản cũ.
3. Lấy SHA-256: `sha256sum <file>` (Git Bash) hoặc `(Get-FileHash <file>).Hash.ToLower()` (PowerShell).
4. Gọi `create_file` với `title`, `parentId`, `contentMimeType` và
   `base64Content` = `sha256:<hash>:<đường dẫn tuyệt đối, dùng />` (VD `D:/.../TC_login_v1.0.xlsx`).
   - `.xlsx` → `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (tự chuyển Google Sheets)
   - `.md` → `text/markdown` (tự chuyển Google Docs, bảng Markdown thành bảng thật)
5. Kiểm tra: Sheets → `get_values` vùng `'Test report'!B4:U4` phải ra số (không `#REF!`);
   Docs → `read_file_content` thấy đủ nội dung.
6. Báo lại tên file kèm link `viewUrl`.

## Quy tắc
- Chỉ upload output của skill. Không upload `.env`, `.auth/`, `test-results/`, file chứa mật khẩu hay cookie.
- Không xóa, di chuyển hay đổi quyền chia sẻ file trên Drive khi chưa được yêu cầu.
- Folder ID thay đổi → cập nhật bảng trên, không hard-code ID ở nơi khác.
