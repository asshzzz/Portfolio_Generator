require('./src/config/env');
const app = require('./src/app');

const port = Number(process.env.PORT || 5000);
app.listen(port, () => {
  console.log(`Resume portfolio API listening on http://localhost:${port}`);
});
