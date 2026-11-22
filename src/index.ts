import 'dotenv/config';
import app from './app.js';
import { connectDB } from './db.js';
import { seedDatabase } from './seed.js';

const PORT = process.env.PORT || 3011;

await connectDB();
await seedDatabase();

app.listen(PORT, () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});