import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

function getUsers() {
  console.log("Reading users from:", usersFilePath);
  if (!fs.existsSync(usersFilePath)) {
    console.log("Users file does not exist at path:", usersFilePath);
    return [];
  }
  try {
    const data = fs.readFileSync(usersFilePath, 'utf8');
    console.log("Successfully read users file, length:", data.length);
    return JSON.parse(data);
  } catch (e) {
    console.error("Error reading users file:", e);
    return [];
  }
}

export const { auth, signIn, signOut, handlers } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log("Authorize called with credentials:", credentials);
        const username = (credentials?.username as string)?.trim();
        const password = credentials?.password as string;

        if (!username || !password) {
          console.log("Missing username or password");
          return null;
        }

        const users = getUsers();
        console.log("Loaded users:", users.map((u: any) => u.username));
        const user = users.find((u: any) => u.username.toLowerCase() === username.toLowerCase());

        if (user) {
          console.log("User found:", user.username);
          const passwordMatch = await bcrypt.compare(password, user.password);
          console.log("Password match:", passwordMatch);
          if (passwordMatch) {
            return {
              id: user.id,
              name: user.username,
              email: `${user.username}@syncedabode.local`,
            };
          }
        } else {
          console.log("User not found");
        }

        return null;
      },
    }),
  ],
});
