import nodemailer from 'nodemailer';

// Generate test SMTP service account from ethereal.email
export async function createTestAccount() {
  try {
    const testAccount = await nodemailer.createTestAccount();
    
    console.log('📧 Test email credentials created:');
    console.log('  User:', testAccount.user);
    console.log('  Pass:', testAccount.pass);
    
    return testAccount;
  } catch (error) {
    console.error('Failed to create test account:', error);
    return null;
  }
}
