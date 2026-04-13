#!/usr/bin/env node
/**
 * CLI Tool: Nhận một file bất kỳ, phân tích Blast Radius để xuất ra Báo cáo Ngữ cảnh cho AI
 */
const fs = require('fs');
const path = require('path');
const CodeGraph = require('../src/graph_core');
const GraphAnalyzer = require('../src/analyzer');

const args = process.argv.slice(2);
if (args.length < 2) {
    console.error("CÚ PHÁP: node bin/get_ai_context.js <đường_dẫn_project_graph.json> <đường_dẫn_file_đang_làm_việc>");
    console.error("Ví dụ: node bin/get_ai_context.js ./project_graph.json ../Jing/ai_tagger.js");
    process.exit(1);
}

const graphPath = path.resolve(args[0]);
const targetFile = Object.is(args[1], '.') ? process.cwd() : path.resolve(args[1]);

const graph = new CodeGraph();
if (!graph.loadGraph(graphPath)) {
    console.error(`❌ Không tìm thấy Graph DB tại: ${graphPath}`);
    console.error("Vui lòng chạy node bin/build_graph.js để tạo Database trước.");
    process.exit(1);
}

const analyzer = new GraphAnalyzer(graph);
const report = analyzer.generateAiContextReport(targetFile);

console.log("\n====== 🤖 KẾT QUẢ KNOWLEDGE GRAPH DÀNH CHO AI LẬP TRÌNH ======\n");
console.log(report);
console.log("\n============================================================\n");
