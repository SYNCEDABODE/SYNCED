import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

function testLogin(username, password) {
  console.log(`Testing login for ${username}...`);
  const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  
  if (!user) {
    console.log('User not found');
    return false;
  }
  
  console.log('User found:', user.username);
  const match = bcrypt.compareSync(password, user.password);
  console.log('Password match:', match);
  return match;
}

// Test with a known user if possible, or just print the users
const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf8'));
console.log("All users in DB:");
users.forEach(u => console.log(`- ${u.username} (hash: ${u.password.substring(0, 15)}...)`));
