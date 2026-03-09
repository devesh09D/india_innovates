import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import prisma from '../../../../lib/prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        role: { label: 'Role', type: 'text' },
        identifier: { label: 'Identifier', type: 'text' }, // phone or email
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password || !credentials?.role) {
          throw new Error('Missing credentials');
        }

        const { role, identifier, password } = credentials;

        if (role === 'citizen') {
          const citizen = await prisma.citizen.findUnique({
            where: { phoneHash: identifier },
          });

          if (!citizen) throw new Error('Citizen not found');

          const isValid = await bcrypt.compare(password, citizen.passwordHash);
          if (!isValid) throw new Error('Invalid password');

          return {
            id: citizen.id,
            name: citizen.name,
            email: citizen.phoneHash, // Use phoneHash as fallback email field for JWT
            role: 'citizen',
          };
        } 
        
        if (role === 'department' || role === 'fieldman') {
          const user = await prisma.adminUser.findUnique({
            where: { email: identifier },
          });

          if (!user) throw new Error('User not found');

          const isValid = await bcrypt.compare(password, user.passwordHash);
          if (!isValid) throw new Error('Invalid password');

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          };
        }

        return null;
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth',
  },
  secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-for-dev',
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
