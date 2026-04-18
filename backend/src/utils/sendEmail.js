import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
    // For development/mocking purposes, we can log the email if not configured
    if (!process.env.EMAIL_USERNAME || process.env.EMAIL_USERNAME === 'your_email@gmail.com') {
        console.log('--- MOCK EMAIL SENT ---');
        console.log(`To: ${options.email}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Message: ${options.message}`);
        console.log('-----------------------');
        return;
    }

    const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE,
        auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    const message = {
        from: `${process.env.EMAIL_FROM} <${process.env.EMAIL_USERNAME}>`,
        to: options.email,
        subject: options.subject,
        text: options.message
    };

    const info = await transporter.sendMail(message);

    console.log('Message sent: %s', info.messageId);
};

export default sendEmail;
