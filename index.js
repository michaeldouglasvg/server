const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/user.route");
const sectionRoutes = require("./routes/section.route");

// User routes
app.use('/api/users', userRoutes);
app.use('/api/sections', sectionRoutes);

mongoose.connect("mongodb://localhost:27017/edu-sec", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

app.listen(5000, () => console.log("Server running on port 5000"));
