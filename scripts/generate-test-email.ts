import { createTestAccount } from '../src/config/test-email';

async function main() {
  console.log('Generating test email credentials...\n');
  
  const account = await createTestAccount();
  
  if (account) {
    console.log('\n✅ Success! Update your .env file with:');
    console.log(`SMTP_HOST=smtp.ethereal.email`);
    console.log(`SMTP_PORT=587`);
    console.log(`SMTP_USER=${account.user}`);
    console.log(`SMTP_PASS=${account.pass}`);
    console.log('\nThen restart your application.');
  } else {
    console.log('\n❌ Failed to generate test account');
    console.log('Make sure you have internet connection and try again.');
  }
}

main().catch(console.error);
