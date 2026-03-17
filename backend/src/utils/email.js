import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send project invitation email
 */
export const sendProjectInviteEmail = async ({
  to,
  inviterName,
  projectName,
  inviteLink,
}) => {
  try {
    const mailOptions = {
      from: `"NoCode API" <${process.env.EMAIL_USER}>`,
      to,
      subject: `You're invited to join ${projectName} 🚀`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>You're Invited 🎉</h2>

          <p><strong>${inviterName}</strong> has invited you to collaborate on the project:</p>

          <h3 style="color:#4CAF50;">${projectName}</h3>

          <p>Click the button below to accept the invitation:</p>

          <a href="${inviteLink}" 
             style="
               display:inline-block;
               padding:12px 20px;
               background:#4CAF50;
               color:white;
               text-decoration:none;
               border-radius:6px;
               margin-top:10px;
             ">
             Accept Invitation
          </a>

          <p style="margin-top:20px;">
            If the button doesn't work, copy this link:
          </p>

          <p>${inviteLink}</p>

          <hr style="margin:20px 0;" />

          <small>This invitation will expire soon.</small>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log(`📧 Invite email sent to ${to}`);
  } catch (err) {
    console.error("❌ Failed to send email:", err.message);
    throw err;
  }
};
