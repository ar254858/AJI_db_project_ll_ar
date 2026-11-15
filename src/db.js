import mongoose from 'mongoose';

export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`Połączono z MongoDB: ${conn.connection.host} (baza: ${conn.connection.name})`);
  } catch (error) {
    console.error(`Błąd połączenia z MongoDB: ${error.message}`);
    process.exit(1);
  }
}