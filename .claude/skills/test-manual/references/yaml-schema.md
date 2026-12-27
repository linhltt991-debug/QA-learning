# Schema bản nháp YAML — `qa/build/<feature>.yaml`

Bản nháp chỉ là input tạm cho `npm run tc:build -- <feature>`; xóa sau khi upload Drive. Sai schema → build báo lỗi.

```yaml
cover:                         # → sheet Cover
  project: E-Commerce hoctest
  module: <Chức năng / màn hình>
  user_story: <Ticket ID hoặc N/A>
  creator: LinhLTT              # QA phụ trách (tên viết tắt)
  created: DD/MM/YYYY
  reviewer: ""                 # để trống cho người review tự điền
  review_date: ""
  purpose: <Tài liệu dùng để...>
  environment: "<OS · Browser + version · Env: URL>"
changes:                       # → Cover > Record of change, tối đa 13 dòng; dòng cuối = version hiện tại
  - { date: DD/MM/YYYY, version: "1.0", item: <chức năng>, type: A, description: <...>, reference: <tài liệu> }
scope:                         # → sheet Scope test
  overview: <tổng quan yêu cầu>
  objective: <mục tiêu test>
  objects:                     # Test object → item/condition → view point
    - name: <Test object>
      items:
        - { name: <item>, objective: <...>, change_type: Add, points: [<view point 1>, <view point 2>] }
  impacts: []                  # cùng cấu trúc objects; rỗng → ghi "Không có"
functions:                     # mỗi phần tử → 1 sheet "Function <name>" (name ≤ 22 ký tự)
  - { name: <Name>, screen: <Screen name>, reference: <ticket / tài liệu>, cases: [...] }
test_data:                     # tùy chọn → sheet Test data
  - { tc: TC_001, name: <tên bảng>, columns: [<cột>], rows: [[<giá trị>]] }
```

Các trường của một test case trong `cases`: [yaml-case-fields.md](yaml-case-fields.md).
Dựng lại bản nháp từ Google Sheets đã có: [update-from-drive.md](update-from-drive.md).
