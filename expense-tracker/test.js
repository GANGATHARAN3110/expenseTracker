const { MongoClient } = require("mongodb");

// Multiple environment variable fixes for OpenSSL issues
process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = "0";
process.env["NODE_OPTIONS"] = "--openssl-legacy-provider --tls-min-v1.0";
process.env["OPENSSL_CONF"] = "";

console.log("Node.js version:", process.version);
console.log("Platform:", process.platform);

const attempts = [
  {
    name: "Attempt 1: MongoDB standard connection with legacy TLS",
    uri: "mongodb+srv://gangatharan:OeiJj7lDHGJjZ0rP@cluster0.pzlyvvz.mongodb.net/expenses?retryWrites=true&w=majority&tls=true&tlsAllowInvalidCertificates=true",
    options: {
      serverSelectionTimeoutMS: 5000,
      family: 4, // Force IPv4
    }
  },
  {
    name: "Attempt 2: Disable all TLS validation",
    uri: "mongodb+srv://gangatharan:OeiJj7lDHGJjZ0rP@cluster0.pzlyvvz.mongodb.net/expenses?retryWrites=true&w=majority",
    options: {
      tls: false,
      ssl: false,
      serverSelectionTimeoutMS: 5000,
      family: 4,
    }
  },
  {
    name: "Attempt 3: Use standard MongoDB port with manual hosts",
    uri: "mongodb://gangatharan:OeiJj7lDHGJjZ0rP@ac-6nckuhn-shard-00-00.pzlyvvz.mongodb.net:27017/expenses?authSource=admin&ssl=true&tlsAllowInvalidCertificates=true",
    options: {
      serverSelectionTimeoutMS: 5000,
      family: 4,
    }
  },
  {
    name: "Attempt 4: Try localhost tunnel (if you have one)",
    uri: "mongodb://gangatharan:OeiJj7lDHGJjZ0rP@127.0.0.1:27017/expenses",
    options: {
      serverSelectionTimeoutMS: 2000,
    }
  }
];

async function testConnection(attempt) {
  console.log(`\n🔧 ${attempt.name}`);
  console.log(`URI: ${attempt.uri.replace(/\/\/.*@/, '//[CREDENTIALS]@')}`);
  
  const client = new MongoClient(attempt.uri, attempt.options);
  
  try {
    console.log("Connecting...");
    
    await Promise.race([
      client.connect(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Connection timeout')), 8000)
      )
    ]);
    
    console.log("✅ Connected!");
    
    const db = client.db("expenses");
    await db.admin().ping();
    console.log("✅ Ping successful!");
    
    await client.close();
    return true;
    
  } catch (err) {
    console.error(`❌ Failed: ${err.message}`);
    try {
      await client.close();
    } catch (e) {}
    return false;
  }
}

async function main() {
  console.log("🚀 Testing different connection methods...\n");
  
  for (const attempt of attempts) {
    const success = await testConnection(attempt);
    if (success) {
      console.log("\n🎉 SUCCESS! Connection method works.");
      return;
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  
  console.log("\n❌ All connection methods failed.");
  console.log("\n💡 Try these solutions:");
  console.log("1. DOWNGRADE Node.js to v16 LTS:");
  console.log("   - Download Node.js v16.20.2 from nodejs.org");
  console.log("   - Uninstall current Node.js first");
  console.log("");
  console.log("2. Use MongoDB local installation:");
  console.log("   - Download MongoDB Community Server");
  console.log("   - Use local connection string");
  console.log("");
  console.log("3. Try different MongoDB driver version:");
  console.log("   npm install mongodb@4.17.0");
  console.log("");
  console.log("4. Use Mongoose instead:");
  console.log("   npm install mongoose");
  console.log("");
  console.log("5. Check if corporate firewall is blocking connections");
}

main().catch(console.error);