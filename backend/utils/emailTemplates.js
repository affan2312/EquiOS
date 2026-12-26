const welcomeEmailTemplate = (name) => ({
    subject: '🏇 Welcome to EquiOS – Your Equestrian Journey Starts Here!',
    text: `Hi ${name},

Welcome to EquiOS! 🎉 We're thrilled to have you join our growing community of riders, trainers, and equestrian enthusiasts.

With EquiOS, you can:
✅ Track your riding progress and competition results
✅ Discover upcoming events
✅ Access exclusive equestrian insights

🚀 Get Started Now:
🔹 Explore upcoming events – Find competitions near you [🔗 Event Listings]
🔹 Join the community – Engage with fellow riders [🔗 Community Hub]

We can't wait to see you in action! If you have any questions, reply to this email.

Happy riding!
The EquiOS Team

📩 Need help? Contact us at affan@equios.co`
});

const resetPasswordEmailTemplate = (name, otp) => ({
    subject: '🔐 Reset Your EquiOS Password',
    text: `Hi ${name},

Your OTP for password reset is:

${otp}
This OTP is only valid for 2 minutes.

Best regards,
The EquiOS Team

📩 Need help? Contact us at affan@equios.co`
});

module.exports = {
    welcomeEmailTemplate,
    resetPasswordEmailTemplate
}; 