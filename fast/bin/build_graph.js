#!/usr/bin/env node
/**
 * CLI Tool: Chạy quét dự án để xây dựng Knowledge Graph Database (JSON)
 */
const fs = require('fs');
const path = require('path');
const CodeGraph = require('../src/graph_core');

const args = process.argv.slice(2);
if (args.length === 0) {
    console.error("CÚ PHÁP: node bin/build_graph.js <thư_mục_chứa_code_cần_quét>");
    console.error("Ví dụ: node bin/build_graph.js ./src");
    process.exit(1);
}

const targetDir = path.resolve(args[0]);
if (!fs.existsSync(targetDir)) {
    console.error("❌ Lỗi: Thư mục không tồn tại: " + targetDir);
    process.exit(1);
}

const graph = new CodeGraph();

// Quét đệ quy (Recursive scan) tất cả file JS, TS
function scanDirectory(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        // Bỏ qua các thư mục tốn tài nguyên
        if (stat.isDirectory()) {
            if(file !== 'node_modules' && file !== '.git' && file !== 'dist' && file !== 'build') {
                scanDirectory(fullPath);
            }
        } else if (file.endsWith('.js') || file.endsWith('.ts') || file.endsWith('.jsx') || file.endsWith('.tsx')) {
            graph.addFileNode(fullPath);
        }
    }
}

console.log(`[CodeGraph] Bắt đầu quét cây thư mục mã nguồn từ: ${targetDir}`);
scanDirectory(targetDir);

// Lưu Output ra thư mục chạy script
const outputPath = path.join(process.cwd(), 'project_graph.json');
graph.saveGraph(outputPath);
