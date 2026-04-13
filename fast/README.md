# Code Graph Engine (Lite)

Phiên bản tái tạo siêu nhẹ (Dependency-Free) của triết lý [code-review-graph](https://github.com/tirth8205/code-review-graph), được viết hoàn toàn bằng hệ sinh thái **Node.js**.

Dự án này sinh ra để giúp các Trợ lý AI Lập trình (AI Coding Assistants như Cursor, Claude Code, Copilot v.v..) không phải scan toàn bộ dự án làm cạn kiệt Token và loãng ngữ cảnh. Thay vào đó, AI chỉ cần kết nối với Code Graph (Bản đồ) này để truy vấn:
1. File hiện tại đang phụ thuộc ai?
2. Nếu mình thay đổi (hoặc làm hỏng) file này, **Blast Radius** (Tầm ảnh hưởng thiệt hại) sẽ quét qua những file nào khác?

## 🚀 Tính năng nổi bật
* **Không cần tải thư viện (0 Dependencies)**: Hoàn toàn chạy bằng Standard Modules của cục bộ Node.js với kỹ thuật RegEx tối ưu. Không cần cài Python hay C++ bindings.
* **Cực kỳ nhẹ**: Quét hàng trăm file chỉ trong chưa tới 1 giây.
* **Lưu bằng Database JSON mộc mạc**: Dễ dàng chép đi máy khác, ném lên server hoặc share Github làm Open-source.

## 🛠 Hướng dẫn sử dụng

### BƯỚC 1: Xây dựng Bản đồ Đồ thị (Build Graph)
Trỏ đường dẫn vào dự án mã nguồn bất kỳ bạn đang làm:
```bash
node bin/build_graph.js ../Jing_Project
```
*> Lệnh này sẽ kết xuất ra 1 database dạng tĩnh: `project_graph.json`*

### BƯỚC 2: Yêu cầu lấy thông tin vòng ảnh hưởng (Get Context / Blast Radius)
Truyền file bạn chuẩn bị thay đổi vào để lấy báo cáo đánh giá:
```bash
node bin/get_ai_context.js project_graph.json ../Jing_Project/main.js
```
Hệ thống sẽ trả lại Context File để bạn hoặc AI đọc, báo cáo chính xác nếu `main.js` bị sửa đổi thì các file nào lân cận cần phải xem lệnh lại.

## 🌱 Đóng góp mã nguồn (For Developers)
Bạn có thể fork hoặc tiếp tục xây dựng dự án bên trong thư mục `src`:
- `ast_parser.js`: Lõi đọc chữ mã nguồn Javascript/Typescript.
- `graph_core.js`: Lõi tạo Mạng lưới lưới Đồ thị.
- `analyzer.js`: Các thuật toán Truy xuất Đồ thị (Path Finding / Impact Query).

---
*Created by: Cấu trúc riêng dành cho Chivas Jing / Nguồn gốc cảm hứng: tirth8205.*
