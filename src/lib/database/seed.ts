import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // Dynamically import auth after dotenv has loaded
    const { auth } = await import('../auth/auth');
    const { db } = await import('./db');
    const { user } = await import('./schemas');
    const { eq } = await import('drizzle-orm');

    // Get admin credentials from environment variables
    const admins = [
      {
        name: 'Alex',
        email: process.env.ADMIN_EMAIL_ALEX as string,
        password: process.env.ADMIN_PASSWORD_ALEX as string,
      },
      {
        name: 'Kristine',
        email: process.env.ADMIN_EMAIL_KRISTINE as string,
        password: process.env.ADMIN_PASSWORD_KRISTINE as string,
      },
    ];

    // Validate env vars
    if (!admins[0].email || !admins[0].password) {
      throw new Error('Missing ADMIN_EMAIL_ALEX or ADMIN_PASSWORD_ALEX in .env.local');
    }
    if (!admins[1].email || !admins[1].password) {
      throw new Error('Missing ADMIN_EMAIL_KRISTINE or ADMIN_PASSWORD_KRISTINE in .env.local');
    }

    for (const admin of admins) {
      try {
        // Check if user already exists
        const existingUser = await db
          .select()
          .from(user)
          .where(eq(user.email, admin.email))
          .limit(1);

        if (existingUser.length > 0) {
          console.log(`⚠️  User ${admin.email} already exists, skipping...`);
          continue;
        }

        // Use better-auth's signup API to create user with credentials
        await auth.api.signUpEmail({
          body: {
            email: admin.email,
            password: admin.password,
            name: admin.name,
          },
        });

        // Update user role to admin
        await db
          .update(user)
          .set({ role: 'admin', emailVerified: true })
          .where(eq(user.email, admin.email));

        console.log(`✅ Created admin user: ${admin.name} (${admin.email})`);
      } catch (error: any) {
        if (error.message?.includes('already exists') || error.code === '23505') {
          console.log(`⚠️  User ${admin.email} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }

    console.log('✨ Seeding completed!');
    console.log('');
    console.log('📧 Admin emails:');
    admins.forEach((admin) => {
      console.log(`   - ${admin.email}`);
    });
  } catch (error: any) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  }

  process.exit(0);
}

seed();
