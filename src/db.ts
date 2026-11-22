import mongoose from 'mongoose';

export async function connectDB(): Promise<void> {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('Błąd: Brak zmiennej środowiskowej MONGO_URI w pliku .env');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`Połączono z MongoDB: ${conn.connection.host} (baza: ${conn.connection.name})`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Błąd połączenia z MongoDB: ${message}`);
    process.exit(1);
  }
}