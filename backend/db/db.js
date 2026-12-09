const mongoose = require("mongoose");
exports.connect = async () => {
  if (!process.env.dbname) {
    throw new Error("dbname environment variable is required");
  }

  await mongoose.connect(process.env.dbname);
  console.log("Connection is successful");
};
