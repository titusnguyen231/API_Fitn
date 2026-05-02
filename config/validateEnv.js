// Fail fast if required env vars are missing (avoids cryptic JWT/Mongo errors at runtime)
const validateEnv = () => {
  const required = ["MONGO_URI", "JWT_SECRET"];
  const missing = required.filter(
    (key) => !process.env[key] || String(process.env[key]).trim() === ""
  );
  if (missing.length > 0) {
    console.error(
      `❌ Missing or empty required environment variable(s): ${missing.join(", ")}`
    );
    process.exit(1);
  }
};

module.exports = validateEnv;
