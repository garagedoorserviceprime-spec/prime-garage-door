const nodemailer = require('nodemailer');

module.exports = async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { name, phone, email, zipcode, service, message } = req.body;

  // Validation
  if (!name || !phone || !zipcode) {
    return res.status(400).json({
      error: 'Missing Required Fields',
      details: 'Name, Phone, and Zip Code are required.'
    });
  }

  // Sanitize inputs
  const cleanName = String(name).trim().substring(0, 100);
  const cleanPhone = String(phone).trim().substring(0, 30);
  const cleanEmail = email ? String(email).trim().substring(0, 100) : 'Not provided';
  const cleanZip = String(zipcode).trim().substring(0, 20);
  const cleanService = service ? String(service).trim().substring(0, 100) : 'General Inquiry';
  const cleanMessage = message ? String(message).trim().substring(0, 2000) : 'No additional details.';

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: true,
        minVersion: 'TLSv1.2'
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 15000
    });

    await transporter.verify();

    await transporter.sendMail({
      from: `"Prime Garage Door Website" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: cleanEmail !== 'Not provided' ? cleanEmail : process.env.EMAIL_USER,
      subject: `🚨 NEW LEAD: ${cleanService} - Zip: ${cleanZip} (${cleanName})`,
      text: `
NEW LEAD FROM WEBSITE
=====================
Name: ${cleanName}
Phone: ${cleanPhone}
Email: ${cleanEmail}
Zip Code: ${cleanZip}
Service: ${cleanService}
Message: ${cleanMessage}
      `,
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background: #E31E24; color: white; padding: 20px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">🔔 New Website Lead</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Prime Garage Door Services</p>
          </div>
          <div style="padding: 30px; background: #ffffff;">
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: bold; color: #333; width: 120px;">Customer:</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #555;">${cleanName}</td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: bold; color: #333;">Phone:</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0;">
                  <a href="tel:${cleanPhone}" style="color: #E31E24; text-decoration: none; font-weight: bold;">${cleanPhone}</a>
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: bold; color: #333;">Email:</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #555;">${cleanEmail}</td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: bold; color: #333;">Zip Code:</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #555;">${cleanZip}</td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; font-weight: bold; color: #333;">Service:</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; color: #555;">${cleanService}</td>
              </tr>
            </table>
            <div style="margin-top: 25px; padding: 20px; background: #f9f9f9; border-radius: 6px; border-left: 4px solid #E31E24;">
              <strong style="color: #333; display: block; margin-bottom: 8px;">Message Details:</strong>
              <p style="margin: 0; color: #555; line-height: 1.6; white-space: pre-wrap;">${cleanMessage}</p>
            </div>
            <div style="margin-top: 25px; text-align: center;">
              <a href="tel:${cleanPhone}" style="display: inline-block; background: #E31E24; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">📞 Call Customer Now</a>
            </div>
          </div>
          <div style="background: #1a1a1a; color: #888; padding: 15px; text-align: center; font-size: 12px;">
            <p style="margin: 0;">Sent automatically from primegaragedoorservices.com</p>
          </div>
        </div>
      `
    });

    return res.status(200).json({ success: true, message: 'Lead sent successfully.' });

  } catch (error) {
    console.error('SMTP Error:', error.message);
    return res.status(500).json({
      error: 'Email failed to send.',
      diagnostic: error.message,
      action: 'Please check your Gmail App Password and environment variables.'
    });
  }
};