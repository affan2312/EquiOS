const transporter = require("../config/email.config");


const send_feedback_email = async (req, res) => {
    const { email, message,name } = req.body;
    
    const mailOptions = {
        from: '"EquiOS" <affan@equios.co>',
        to: 'affan@equios.co',
        subject: 'Feedback from ' + name,
        text: message + ' from ' + email
    };
    
    await transporter.transporter.sendMail(mailOptions);
   
    res.status(200).json({
        message: "Email sent successfully"
    });
};


module.exports = {
    send_feedback_email
};

