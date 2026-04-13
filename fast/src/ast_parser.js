/**
 * ast_parser.js
 * Đảm nhiệm việc đọc nội dung file mã nguồn và bóc tách các import/require (Dependencies)
 * Sử dụng Regex để 100% dependency-free, không bắt buộc cài library bên thứ 3.
 */

const fs = require('fs');
const path = require('path');

// Lấy danh sách dependencies từ 1 file JS/TS
function extractDependencies(filePath) {
    if (!fs.existsSync(filePath)) return [];
    
    const content = fs.readFileSync(filePath, 'utf-8');
    const dependencies = new Set();

    // Regex 1: require('module')
    const requireRegex = /require\(['"]([^'"]+)['"]\)/g;
    // Regex 2: import { func } from 'module'
    const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g;
    // Regex 3: import('module') - dynamic
    const dynamicImportRegex = /import\(['"]([^'"]+)['"]\)/g;

    let match;
    while ((match = requireRegex.exec(content)) !== null) {
        dependencies.add(match[1]);
    }
    while ((match = importRegex.exec(content)) !== null) {
        dependencies.add(match[1]);
    }
    while ((match = dynamicImportRegex.exec(content)) !== null) {
        dependencies.add(match[1]);
    }

    // Resolve các đường dẫn relative để chuẩn hoá Tên File
    return Array.from(dependencies).map(dep => {
        if (dep.startsWith('.')) {
            const dir = path.dirname(filePath);
            // Đảm bảo không bị mất đuôi extension, ta sẽ append tạm '.js' nếu thiếu
            return path.resolve(dir, dep);
        }
        return dep; // Trả về npm module name
    });
}

// Bóc tách danh sách module export (Các hàm, biến chia sẻ ra ngoài)
function extractExports(filePath) {
     if (!fs.existsSync(filePath)) return [];
     const content = fs.readFileSync(filePath, 'utf-8');
     const exports = new Set();

     const exportFuncRegex = /export\s+(?:async\s+)?function\s+([a-zA-Z0-9_]+)/g;
     const exportConstRegex = /export\s+(?:const|let|var)\s+([a-zA-Z0-9_]+)/g;
     const moduleExportRegex = /module\.exports\s*=\s*\{([^}]+)\}/g;

     let match;
     while ((match = exportFuncRegex.exec(content)) !== null) {
         exports.add(match[1]);
     }
     while ((match = exportConstRegex.exec(content)) !== null) {
         exports.add(match[1]);
     }
     while ((match = moduleExportRegex.exec(content)) !== null) {
         const block = match[1];
         // Tách các định dạng module.exports = { funcA, funcB }
         const fns = block.split(',').map(s => s.split(':')[0].trim()).filter(Boolean);
         fns.forEach(f => exports.add(f));
     }

     return Array.from(exports);
}

module.exports = {
    extractDependencies,
    extractExports
};
