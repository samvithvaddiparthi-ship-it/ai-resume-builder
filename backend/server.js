require("dotenv").config();
const app = require("./app/app");
const connectDB = require("./config/db");

// Connect to MongoDB
connectDB();

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   AI Resume Builder Backend Server    ║
  ╠════════════════════════════════════════╣
  ║   Status: ✅ Running                   ║
  ║   Port: ${PORT}                           ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}              ║
  ╚════════════════════════════════════════╝
  `);
  console.log(`🚀 Server: http://localhost:${PORT}`);
  console.log(`📊 API: http://localhost:${PORT}/api`);
});
