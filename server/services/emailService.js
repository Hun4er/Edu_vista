const nodemailer = require('nodemailer');

const getOtpEmailTemplate = (otp, type) => {
    const isRegister = type === 'register';
    const heading = isRegister ? 'Verify Your Account' : 'Reset Your Password';
    const subtitle = isRegister ? 'Secure Account Verification' : 'Secure Password Reset';
    const message = isRegister 
        ? 'Use the following OTP to complete your registration' 
        : 'Use the following OTP to reset your password';

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>EduVista OTP</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #0f172a; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0f172a; padding: 40px 20px;">
                <tr>
                    <td align="center">
                        <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 500px; background-color: #1e293b; border-radius: 16px; overflow: hidden; border: 1px solid #334155; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);">
                            <tr>
                                <td align="center" style="padding: 40px 40px 20px;">
                                    <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: -0.025em;">EduVista</h1>
                                    <div style="height: 4px; width: 40px; background-color: #6d28d9; margin: 12px auto 0; border-radius: 2px;"></div>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 0 40px 40px;">
                                    <div style="text-align: center;">
                                        <h2 style="margin: 0; color: #f1f5f9; font-size: 22px; font-weight: 700;">${heading}</h2>
                                        <p style="margin: 8px 0 0; color: #94a3b8; font-size: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;">${subtitle}</p>
                                        <div style="margin: 32px 0; padding: 24px; background-color: #0f172a; border-radius: 12px; border: 1px solid #334155;">
                                            <p style="margin: 0 0 16px; color: #cbd5e1; font-size: 15px;">${message}</p>
                                            <h1 style="margin: 0; color: #6d28d9; font-size: 42px; font-weight: 800; letter-spacing: 8px;">${otp}</h1>
                                            <p style="margin: 16px 0 0; color: #64748b; font-size: 13px;">Valid for 5 minutes only.</p>
                                        </div>
                                        <p style="margin: 0; color: #94a3b8; font-size: 14px; line-height: 1.6;"> If you didn't request this code, please ignore this email or contact support if you have concerns. </p>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td align="center" style="padding: 20px 40px; background-color: #0f172a33; border-top: 1px solid #334155;">
                                    <p style="margin: 0; color: #64748b; font-size: 12px;">&copy; 2026 EduVista Platform. All rights reserved.</p>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
        </html>
    `;
};

const sendOTPEmail = async (email, otp, type = 'register') => {
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const subject = type === 'register' 
            ? 'EduVista Registration OTP' 
            : 'EduVista Password Reset OTP';

        try {
            await transporter.verify();
        } catch (verifyError) {
            console.error('SMTP Connection Error:', verifyError.message);
            throw new Error('Could not connect to email server');
        }

        const mailOptions = {
            from: `EduVista <${process.env.SENDER_EMAIL}>`,
            to: email,
            subject: subject,
            html: getOtpEmailTemplate(otp, type),
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending OTP Email:', error.message);
        return false;
    }
};

module.exports = { sendOTPEmail };
