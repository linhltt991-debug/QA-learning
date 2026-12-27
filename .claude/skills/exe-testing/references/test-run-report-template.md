# Mẫu báo cáo test run — `qa/test-runs/<YYYYMMDD>-<env>.md`

Chạy nhiều lần trong ngày → thêm hậu tố `-2`, `-3`.

````markdown
# Test run <YYYY-MM-DD> — <Dev / Prod>

- Lệnh: `<lệnh đã chạy>` · Branch / commit: <...> · Người chạy: <agent / QA>
- Bắt đầu: <hh:mm> · Thời lượng: <x>s · Playwright <version>

## Tổng quan
| Tổng | Pass | Fail | Flaky | Skipped |
|------|------|------|-------|---------|
| <n> | <n> | <n> | <n> | <n> |

## Test lỗi
| Feature · mã TC | Loại lỗi | Nguyên nhân / ghi chú | Bug |
|--------------|----------|-----------------------|-----|
| <feature> · TC_<NNN> | Bug sản phẩm / Script / Môi trường / Dữ liệu / Flaky | <...> | BUG-<...> |

## Đánh giá
- Kết luận: <Đạt / Không đạt> — <lý do>
- Việc cần làm tiếp: <...>
````
