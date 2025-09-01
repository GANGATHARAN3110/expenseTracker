// Test file to check imports
console.log('Testing imports...');

try {
  const db = require('./config/db');
  console.log('✅ DB module loaded successfully');
} catch (err) {
  console.log('❌ DB module failed:', err.message);
}

try {
  const logger = require('./config/logger');
  console.log('✅ Logger module loaded successfully');
} catch (err) {
  console.log('❌ Logger module failed:', err.message);
}

try {
  const auth = require('./middleware/auth');
  console.log('✅ Auth middleware loaded successfully');
} catch (err) {
  console.log('❌ Auth middleware failed:', err.message);
}

console.log('Test complete!');