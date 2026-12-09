import 'dotenv/config';
import app from './app.js';
import { connectDB } from './db.js';
import { seed } from './seed.js';

const PORT = process.env.PORT || 3011;

await connectDB();
await seed();

app.listen(PORT, () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});