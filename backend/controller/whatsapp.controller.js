const { sendWhatsappMessage } = require("../service/whatsapp.service");

const sendMessage = async (req, res) => {
    try{
        const { message, phoneNumber } = req.body;

    const messageSent = await sendWhatsappMessage(message, phoneNumber);

        res.status(200).json({ message: 'Message sent successfully' });
    } catch (error) {
        res.status(500).send(error);
    }
};

const callBackMessage = async (req, res) => {
    console.log(req.body);
    res.send(req.body);
};

module.exports = { sendMessage, callBackMessage };
