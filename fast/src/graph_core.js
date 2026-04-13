/**
 * graph_core.js
 * Lõi Engine: Xây dựng Đồ thị (Graph). Tính năng tương tự chức năng SQLite của code-review-graph
 * Nhưng chuyển thể sang thuần JSON để cực kì dễ tái sử dụng và chia sẻ.
 */
const fs = require('fs');
const path = require('path');
const parser = require('./ast_parser');

class CodeGraph {
    constructor() {
        this.nodes = {}; // { absoluteFilePath: { name, type, exports } }
        this.edges = []; // [ { source: absoluteFilePath, target: moduleNameOrPath } ]
    }

    // Đẩy một node (một file gốc) vào bản đồ Graph
    addFileNode(filePath) {
        if (!fs.existsSync(filePath)) return;
        
        // Chuẩn hóa đường dẫn tránh lỗi Windows/Mac
        const normalizedPath = path.resolve(filePath);
        if (this.nodes[normalizedPath]) return; // Bỏ qua nếu đã quét rồi

        const fileExports = parser.extractExports(normalizedPath);
        
        this.nodes[normalizedPath] = {
            id: normalizedPath,
            name: path.basename(normalizedPath),
            type: 'FILE',
            exports: fileExports
        };

        // Tìm tất cả Module mà File này "import/require" và tạo Edge
        const dependencies = parser.extractDependencies(normalizedPath);
        dependencies.forEach(dep => {
             this.edges.push({
                 source: normalizedPath,
                 target: dep
             });
        });
    }

    // Xuất JSON
    saveGraph(outputPath) {
        const data = {
             nodes: this.nodes,
             edges: this.edges,
             generatedAt: new Date().toISOString(),
             version: "1.0.0"
        };
        fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
        console.log(`[CodeGraph] Trích xuất thành công! Tìm thấy ${Object.keys(this.nodes).length} file (nodes) và ${this.edges.length} liên kết (edges).`);
        console.log(`[CodeGraph] Đã lưu tại: ${outputPath}`);
    }

    // Nhập Đồ thị đã quét từ trước
    loadGraph(inputPath) {
        if (fs.existsSync(inputPath)) {
            const data = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
            this.nodes = data.nodes || {};
            this.edges = data.edges || [];
            return true;
        }
        return false;
    }
}

module.exports = CodeGraph;
