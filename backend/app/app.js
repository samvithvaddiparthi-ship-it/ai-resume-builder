const express = require("express");
const cors = require("cors");
const resumeRoutes = require("../routes/resumeRoutes");
const authRoutes = require("../routes/authRoutes");
const { testConnection } = require("../services/aiService");

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/resume", resumeRoutes);
app.use("/api/auth", authRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ 
    message: "AI Resume Builder Backend API 🚀",
    version: "1.0.0",
    status: "running",
    endpoints: {
      auth: "/api/auth",
      resume: "/api/resume",
      health: "/health"
    }
  });
});

// Detailed health check
app.get("/health", async (req, res) => {
  const health = {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: "unknown",
      openai: "unknown"
    },
    environment: {
      nodeVersion: process.version,
      platform: process.platform,
      mode: process.env.NODE_ENV || 'development'
    },
    configuration: {
      port: process.env.PORT || 5001,
      mongoConfigured: !!process.env.MONGO_URI,
      openaiConfigured: !!(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here')
    }
  };

  // Check MongoDB connection
  const mongoose = require("mongoose");
  if (mongoose.connection.readyState === 1) {
    health.services.database = "connected";
  } else if (mongoose.connection.readyState === 2) {
    health.services.database = "connecting";
  } else {
    health.services.database = "disconnected";
    health.status = "degraded";
  }

  // Check OpenAI configuration
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
    health.services.openai = "not_configured";
    health.status = "degraded";
    health.warnings = health.warnings || [];
    health.warnings.push("OpenAI API key is not configured. AI features will not work.");
  } else {
    health.services.openai = "configured";
  }

  // Test OpenAI connection if requested
  if (req.query.test_openai === 'true') {
    try {
      const openaiOk = await testConnection();
      health.services.openai = openaiOk ? "connected" : "connection_failed";
      if (!openaiOk) {
        health.status = "degraded";
      }
    } catch (error) {
      health.services.openai = "error";
      health.status = "degraded";
      health.errors = health.errors || [];
      health.errors.push(`OpenAI: ${error.message}`);
    }
  }

  const statusCode = health.status === "ok" ? 200 : 503;
  res.status(statusCode).json(health);
});

// Configuration check endpoint
app.get("/api/config-check", (req, res) => {
  const checks = {
    mongoUri: {
      configured: !!process.env.MONGO_URI,
      hasPlaceholder: process.env.MONGO_URI && process.env.MONGO_URI.includes('<db_password>'),
      valid: process.env.MONGO_URI && !process.env.MONGO_URI.includes('<') && !process.env.MONGO_URI.includes('>')
    },
    openaiKey: {
      configured: !!process.env.OPENAI_API_KEY,
      hasPlaceholder: process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here',
      valid: process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith('sk-') && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here'
    },
    jwtSecret: {
      configured: !!process.env.JWT_SECRET,
      isDefault: process.env.JWT_SECRET === 'your_super_secret_jwt_key_change_this_in_production_2024'
    }
  };

  const issues = [];
  
  if (!checks.mongoUri.configured) {
    issues.push("MONGO_URI is not set in .env file");
  } else if (checks.mongoUri.hasPlaceholder) {
    issues.push("MONGO_URI contains placeholder <db_password> - replace with actual password");
  } else if (!checks.mongoUri.valid) {
    issues.push("MONGO_URI appears invalid - contains < or > characters");
  }

  if (!checks.openaiKey.configured) {
    issues.push("OPENAI_API_KEY is not set in .env file");
  } else if (checks.openaiKey.hasPlaceholder) {
    issues.push("OPENAI_API_KEY is still the placeholder value - get real key from https://platform.openai.com/api-keys");
  } else if (!checks.openaiKey.valid) {
    issues.push("OPENAI_API_KEY appears invalid - should start with 'sk-'");
  }

  if (checks.jwtSecret.isDefault && process.env.NODE_ENV === 'production') {
    issues.push("JWT_SECRET is still the default value - should be changed in production");
  }

  res.json({
    allConfigured: issues.length === 0,
    checks,
    issues,
    message: issues.length === 0 
      ? "✅ All configurations look good!" 
      : `⚠️  ${issues.length} configuration issue(s) found`
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: "Route not found",
    path: req.path,
    availableRoutes: [
      "GET /",
      "GET /health",
      "GET /api/config-check",
      "POST /api/auth/register",
      "POST /api/auth/login",
      "POST /api/resume/generate",
      "GET /api/resume"
    ]
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  // Don't leak error details in production
  const errorResponse = {
    success: false,
    message: "Something went wrong!",
    timestamp: new Date().toISOString()
  };

  if (process.env.NODE_ENV === 'development') {
    errorResponse.error = err.message;
    errorResponse.stack = err.stack;
  }

  res.status(err.statusCode || 500).json(errorResponse);
});

module.exports = app;

