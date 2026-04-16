import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    mongoose.connection.on('connected',() => {
      console.log("Database connected successfully");
    });
   await mongoose.connect(`${process?.env?.MONGODB_URI}/Baphnis-lab`);
  } catch (error) {
    console.log("Database connection error--->", error?.message);
    process.exit(1);
  }
};
