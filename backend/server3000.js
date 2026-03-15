const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({ 
    message: '✅ SUCCESS! Server is working on port 3000',
    time: new Date().toISOString()
  });
});

app.get('/test', (req, res) => {
  res.json({ test: 'ok', number: 42 });
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('\n' + '='.repeat(60));
  console.log('🎉 SERVER IS DEFINITELY RUNNING ON PORT 3000');
  console.log('='.repeat(60));
  console.log('📱 Open your browser and go to:');
  console.log('   http://localhost:3000');
  console.log('   OR');
  console.log('   http://127.0.0.1:3000');
  console.log('='.repeat(60));
});
