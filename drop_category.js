const mysql = require('mysql2/promise');

async function dropCategory() {
    try {
        const connection = await mysql.createConnection({ host: 'localhost', user: 'root', password: '', database: 'nnptud_c6' });
        
        console.log("Tạm tắt kiểm tra khóa ngoại...");
        await connection.query('SET FOREIGN_KEY_CHECKS=0;');
        
        try {
            console.log("Xóa khóa ngoại và cột categoryId khỏi products...");
            // The constraint name is often `products_ibfk_1` OR `products_category_id_foreign_idx`.
            // But doing DROP FOREIGN KEY can be tricky if we don't know the exact name.
            // Using a query to find the constraint name dynamically.
            const [rows] = await connection.query(`
                SELECT CONSTRAINT_NAME 
                FROM information_schema.KEY_COLUMN_USAGE 
                WHERE TABLE_SCHEMA = 'nnptud_c6' 
                  AND TABLE_NAME = 'products' 
                  AND COLUMN_NAME = 'categoryId' 
                  AND REFERENCED_TABLE_NAME = 'categories'
            `);
            if (rows.length > 0) {
                const constraintName = rows[0].CONSTRAINT_NAME;
                await connection.query(`ALTER TABLE products DROP FOREIGN KEY ${constraintName};`);
                console.log(`Đã xóa khóa ngoại: ${constraintName}`);
            }
            await connection.query('ALTER TABLE products DROP COLUMN categoryId;');
            console.log("Đã xóa cột categoryId.");
        } catch (e) {
            console.log("Lỗi khi xóa cột/khóa ngoại (có thể đã xóa rồi):", e.message);
        }

        console.log("Xóa bảng categories...");
        await connection.query('DROP TABLE IF EXISTS categories;');
        
        console.log("Bật lại kiểm tra khóa ngoại...");
        await connection.query('SET FOREIGN_KEY_CHECKS=1;');
        
        await connection.end();
        console.log("Xóa bảng Category thành công!");
    } catch (e) {
        console.error("Lỗi:", e.message);
    }
}

dropCategory();
