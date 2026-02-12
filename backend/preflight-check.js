#!/usr/bin/env node

/**
 * Pre-flight Configuration Check
 * Validates environment setup before starting the server
 */

require('dotenv').config();

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = '') {
  console.log(`${color}${message}${colors.reset}`);
}

function header(title) {
  console.log('\n' + '='.repeat(60));
  log(title, colors.bright + colors.cyan);
  console.log('='.repeat(60) + '\n');
}

function checkItem(name, condition, error, warning = null) {
  const status = condition ? '✅' : '❌';
  const color = condition ? colors.green : colors.red;
  log(`${status} ${name}`, color);
  
  if (!condition && error) {
    log(`   ↳ ${error}`, colors.yellow);
  }
  
  if (condition && warning) {
    log(`   ⚠️  ${warning}`, colors.yellow);
  }
  
  return condition;
}

async function checkMongoDB() {
  if (!process.env.MONGO_URI) return false;
  
  try {
    const mongoose = require('mongoose');
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    await mongoose.disconnect();
    return true;
  } catch (error) {
    return false;
  }
}

async function checkOpenAI() {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
    return false;
  }
  
  try {
    const OpenAI = require('openai').default;
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'test' }],
      max_tokens: 5
    });
    
    return response.choices && response.choices.length > 0;
  } catch (error) {
    log(`   OpenAI Error: ${error.message}`, colors.red);
    return false;
  }
}

async function main() {
  header('🚀 AI Resume Builder - Pre-flight Check');
  
  let allPassed = true;
  const issues = [];

  // Check .env file exists
  const fs = require('fs');
  const envExists = fs.existsSync('.env');
  allPassed &= checkItem(
    '.env file exists',
    envExists,
    'Create a .env file in the backend directory. See .env.example for template.'
  );

  if (!envExists) {
    log('\n❌ Cannot proceed without .env file!', colors.red);
    log('Copy .env.example to .env and update the values.\n', colors.yellow);
    process.exit(1);
  }

  log('\n' + '─'.repeat(60), colors.blue);
  log('Environment Variables', colors.bright);
  log('─'.repeat(60), colors.blue);

  // MongoDB Configuration
  const mongoConfigured = !!process.env.MONGO_URI;
  const mongoHasPlaceholder = process.env.MONGO_URI && process.env.MONGO_URI.includes('<db_password>');
  const mongoValid = mongoConfigured && !mongoHasPlaceholder;
  
  allPassed &= checkItem(
    'MONGO_URI configured',
    mongoConfigured,
    'Add MONGO_URI to your .env file'
  );
  
  if (mongoConfigured) {
    allPassed &= checkItem(
      'MONGO_URI has no placeholders',
      !mongoHasPlaceholder,
      'Replace <db_password> with your actual MongoDB password'
    );
  }

  // OpenAI Configuration
  const openaiConfigured = !!process.env.OPENAI_API_KEY;
  const openaiIsPlaceholder = process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here';
  const openaiValid = openaiConfigured && !openaiIsPlaceholder && process.env.OPENAI_API_KEY.startsWith('sk-');
  
  allPassed &= checkItem(
    'OPENAI_API_KEY configured',
    openaiConfigured,
    'Add OPENAI_API_KEY to your .env file'
  );
  
  if (openaiConfigured) {
    allPassed &= checkItem(
      'OPENAI_API_KEY is not placeholder',
      !openaiIsPlaceholder,
      'Get a real API key from https://platform.openai.com/api-keys'
    );
    
    allPassed &= checkItem(
      'OPENAI_API_KEY format valid',
      openaiValid || openaiIsPlaceholder,
      'API key should start with "sk-"'
    );
  }

  // JWT Secret
  const jwtConfigured = !!process.env.JWT_SECRET;
  const jwtIsDefault = process.env.JWT_SECRET === 'your_super_secret_jwt_key_change_this_in_production_2024';
  
  checkItem(
    'JWT_SECRET configured',
    jwtConfigured,
    'Add JWT_SECRET to your .env file',
    jwtIsDefault ? 'Using default JWT secret - change this in production!' : null
  );

  // Port Configuration
  const portConfigured = !!process.env.PORT;
  checkItem(
    'PORT configured',
    portConfigured,
    null,
    !portConfigured ? 'Using default port 5001' : null
  );

  log('\n' + '─'.repeat(60), colors.blue);
  log('Service Connectivity', colors.bright);
  log('─'.repeat(60), colors.blue);

  // Test MongoDB Connection
  if (mongoValid) {
    log('⏳ Testing MongoDB connection...', colors.yellow);
    const mongoOk = await checkMongoDB();
    allPassed &= checkItem(
      'MongoDB connection',
      mongoOk,
      'Cannot connect to MongoDB. Check connection string and network access.'
    );
  } else {
    log('⊘ Skipping MongoDB test (not configured)', colors.yellow);
  }

  // Test OpenAI Connection
  if (openaiValid) {
    log('⏳ Testing OpenAI API...', colors.yellow);
    const openaiOk = await checkOpenAI();
    allPassed &= checkItem(
      'OpenAI API connection',
      openaiOk,
      'Cannot connect to OpenAI. Check API key and account status.'
    );
  } else {
    log('⊘ Skipping OpenAI test (not configured)', colors.yellow);
  }

  log('\n' + '='.repeat(60), colors.blue);
  
  if (allPassed) {
    log('✅ All checks passed! Ready to start server.', colors.green + colors.bright);
    log('Run: npm start', colors.cyan);
    log('='.repeat(60) + '\n', colors.blue);
    process.exit(0);
  } else {
    log('❌ Some checks failed. Please fix the issues above.', colors.red + colors.bright);
    log('\nQuick fixes:', colors.yellow);
    log('1. Ensure backend/.env file exists', colors.white);
    log('2. Update MONGO_URI with real password (no <brackets>)', colors.white);
    log('3. Add real OPENAI_API_KEY from platform.openai.com', colors.white);
    log('\nSee AI_CONNECTION_FIX.md for detailed instructions.', colors.cyan);
    log('='.repeat(60) + '\n', colors.blue);
    process.exit(1);
  }
}

main().catch(error => {
  log(`\n❌ Pre-flight check failed: ${error.message}`, colors.red);
  process.exit(1);
});
