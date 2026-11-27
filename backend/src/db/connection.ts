import { connect, disconnect } from 'mongoose';

export default async function connectToDatabase() {
  const mongoUrl = process.env.MONGODB_URL;
  if (!mongoUrl) {
    throw new Error('MONGODB_URL is not set');
  }

  try {
    await connect(mongoUrl);
  } catch (error) {
    console.error(error);
    throw new Error('Cannot connect to MongoDB', { cause: error });
  }
}

async function disconnectFromDatabase() {
  try {
    await disconnect();
  } catch (error) {
    console.error(error);
    throw new Error('Cannot disconnect from MongoDB', { cause: error });
  }
}

export { connectToDatabase, disconnectFromDatabase };
