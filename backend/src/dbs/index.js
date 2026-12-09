const mongoose = require('mongoose');
const config = require('../configs');

/**
 * Step 3: Connect MongoDB to Node.js Using Mongoose
 *
 * 7 điều lưu ý:
 * 1. Chỉ nên tạo 1 kết nối (singleton) cho toàn app, không tạo kết nối mới mỗi request.
 * 2. Mongoose có connection pool sẵn; có thể cấu hình maxPoolSize khi cần.
 * 3. Mongoose v6+ không cần useNewUrlParser/useUnifiedTopology như các bản cũ.
 * 4. Nên lắng nghe sự kiện kết nối (connected/error/disconnected) để debug/vận hành.
 * 5. Không mở/đóng kết nối cho từng query (tốn tài nguyên, chậm).
 * 6. Ở môi trường dev nên kiểm tra số lượng connection để tránh leak.
 * 7. Nên đóng kết nối khi app shutdown (SIGINT/SIGTERM) để tránh dangling connection.
 */

class Database {
  constructor() {
    this._connect();
  }

  _connect() {
    if (process.env.NODE_ENV !== 'production') {
      mongoose.set('debug', true);
    }

    mongoose
      .connect(config.db.uri, {
        maxPoolSize: 50,
      })
      .then(() => {
        console.log('[MongoDB] Connected:', config.db.uri);
        this._checkConnections();
      })
      .catch((err) => {
        console.error('[MongoDB] Connection error:', err.message);
      });

    mongoose.connection.on('connected', () => {
      console.log('[MongoDB] Event: connected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Event: error', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Event: disconnected');
    });
  }

  _checkConnections() {
    const count = mongoose.connections.length;
    console.log(`[MongoDB] Active connections: ${count}`);
  }

  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }
}

const instanceMongoDb = Database.getInstance();

module.exports = instanceMongoDb;
