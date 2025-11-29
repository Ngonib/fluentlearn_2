
import { neonConfig, Pool } from '@neondatabase/serverless';
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';
import ws from 'ws';

// Configure WebSocket for Neon
neonConfig.webSocketConstructor = ws;

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString("hex")}.${salt}`;
}

async function createMasterAdmin() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  const username = "Master_Admin";
  const password = "1234567";
  const displayName = "Master Administrator";
  const email = "admin@example.com";
  
  const hashedPassword = await hashPassword(password);
  
  try {
    const result = await pool.query(
      `INSERT INTO users (username, password, role, display_name, email) 
       VALUES ($1, $2, $3, $4, $5) 
       ON CONFLICT (username) DO NOTHING 
       RETURNING id, username, role`,
      [username, hashedPassword, "master_admin", displayName, email]
    );
    
    if (result.rows.length > 0) {
      console.log('Master Admin created successfully:', result.rows[0]);
      console.log(`Username: ${username}`);
      console.log(`Password: ${password}`);
    } else {
      console.log('Master Admin user already exists');
    }
  } catch (error) {
    console.error('Error creating Master Admin:', error);
  } finally {
    await pool.end();
  }
}

createMasterAdmin();
