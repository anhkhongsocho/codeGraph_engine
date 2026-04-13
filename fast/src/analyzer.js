/**
 * analyzer.js
 * Cung cấp sức mạnh chính của Code Review Graph: TÍNH TOÁN BLAST RADIUS.
 * "Nếu thay đổi Code ở File A, thì những File nào khác sẽ bị ảnh hưởng (chết link/lỗi app)?"
 */
const path = require('path');

class GraphAnalyzer {
    constructor(graphInstance) {
        this.graph = graphInstance;
    }

    /**
     * Tìm tất cả các file mà File truyền vào ĐANG SỬ DỤNG GỌI TỚI (Dependencies)
     */
    getDependencies(filePath) {
        const absolutePath = path.resolve(filePath);
        const edges = this.graph.edges.filter(edge => edge.source === absolutePath);
        return edges.map(e => e.target);
    }

    /**
     * TÍNH TOÁN BLAST RADIUS (Tính chất dây chuyền)
     * Tìm tất cả các file có Gọi/Import File truyền vào
     * Để biết tầm ảnh hưởng lan rộng tới đâu nếu ta sửa file truyền vào.
     */
    getDependents(filePath) {
        const absolutePath = path.resolve(filePath);
        // Do có thể import tương đối (không có đuôi .js), ta khớp path lỏng lẻo 1 chút
        const searchPhrase = String(absolutePath).replace(/\.[^/.]+$/, ""); // strip extension
        const searchBasename = path.basename(searchPhrase);

        const dependents = [];
        this.graph.edges.forEach(edge => {
            // Target có thể là đường dẫn đầy đủ, hoặc đường dẫn tương đối (./utils) 
            if (edge.target === absolutePath || 
                edge.target.includes(searchBasename) ||
                edge.target === searchPhrase) {
                dependents.push(edge.source);
            }
        });

        // Unique filter
        return [...new Set(dependents)];
    }

    /**
     * Tạo ngữ cảnh tối giản cho LLM/AI dựa trên 1 file cụ thể
     * AI không cần đọc full project, chỉ cần đọc report của hàm này.
     */
    generateAiContextReport(targetFilePath) {
        if(!this.graph.nodes[path.resolve(targetFilePath)]) {
            return `Lỗi: File ${targetFilePath} không nằm trong Đồ thị mã nguồn hiện tại.`;
        }

        const deps = this.getDependencies(targetFilePath);
        const blastRadius = this.getDependents(targetFilePath);
        const me = this.graph.nodes[path.resolve(targetFilePath)];

        let report = `### [AI CONTEXT] CODE GRAPH REPORT FOR: ${me.name}\n\n`;
        report += `**Functions/Constants Exported:**\n`;
        if (me.exports.length > 0) {
            report += me.exports.map(e => `- ${e}`).join('\n') + '\n\n';
        } else {
            report += `- (None)\n\n`;
        }

        report += `**Dependencies (Files this relies on):**\n`;
        if (deps.length > 0) {
            report += deps.map(d => `- ${d}`).join('\n') + '\n\n';
        } else {
            report += `- (None)\n\n`;
        }

        report += `**BLAST RADIUS (Files impacted if this code changes):**\n`;
        if (blastRadius.length > 0) {
            report += blastRadius.map(b => `- ${b}`).join('\n') + '\n';
        } else {
            report += `- (Safe to modify. No dependents detected in scan.)\n`;
        }

        return report;
    }
}

module.exports = GraphAnalyzer;
