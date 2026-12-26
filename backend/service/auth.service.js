const User = require("../model/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { transporter } = require("../config/email.config");
const {
  welcomeEmailTemplate,
  resetPasswordEmailTemplate,
} = require("../utils/emailTemplates");
const OTP = require("../model/otp.model");

const user_check_service = async (payload) => {
  const { email, password } = payload;
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new Error("User Not Found");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid Password");
  }
  let rider_relation = null;
  if (user.user_type == "Rider_Relation") {
    rider_relation = await User.findOne({
      where: { user_id: user.user_id, user_type: "Rider" },
    });
    if (!rider_relation) {
      throw new Error("Rider Not Found");
    }
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, user_type: user.user_type },
    "1234567890",
    { expiresIn: "1h" }
  );
  const refresh_token = jwt.sign(
    { id: user.id, email: user.email, user_type: user.user_type },
    "1234567890",
    { expiresIn: "5d" }
  );

  if (rider_relation != null) {
    // rider_relation = rider_relation.dataValues;
    return { user: rider_relation, token, refresh_token, rider_relation: user };
  }

  return { user, token, refresh_token };
};

const user_register_service = async (payload) => {
  let createdUser = true;
  if (payload?.user_id?.trim() && payload?.user_type == "Rider_Relation") {
    let userCheck = await User.findOne({ where: { user_id: payload.user_id } });
    if (!userCheck) {
      throw new Error("Rider Not Found");
    }
  }
  if (payload?.user_id != null && payload?.user_type == "Rider") {
    let userCheck = await User.findOne({ where: { user_id: payload.user_id } });

    if (userCheck) {
      if (
        userCheck?.dataValues?.email == null ||
        userCheck?.dataValues?.email == ""
      ) {
        createdUser = false;
      } else {
        throw new Error("Rider Already Exists, Please Contact Admin");
      }
    }
  }

  if (payload?.password != undefined && payload?.password != null) {
    let password = await bcrypt.hash(payload.password, 10);
    payload.password = password;
  }

  payload.status = "pending";
  let user;
  if (createdUser) {
    user = await User.create(payload);
  } else {
    user = await User.update(payload, { where: { user_id: payload.user_id } });
  }
  try {
    const template = welcomeEmailTemplate(payload.name);
    const mailOptions = {
      from: '"EquiOS" <affan@equios.co>',
      to: user.email,
      subject: template.subject,
      text: template.text,
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.log(error);
  }
  return user.dataValues;
};

const get_riders_service = async (payload) => {
  const riders = await User.findAll({ where: { user_type: "Rider" } });
  return riders;
};

const update_password_service = async (payload) => {
  const { email, otp, password } = payload;
  try {
    // Add debug logging
    console.log('Received payload:', { email, otp });
    
    const otp_model = await OTP.findOne({ where: { otp: otp, email: email } });
    console.log('Found OTP model:', otp_model?.dataValues);
    
    if (!otp_model?.dataValues) {
      console.log('No OTP found for:', { email, otp });
      throw new Error("Invalid OTP");
    }

    let password1 = await bcrypt.hash(password, 10);
    const user = await User.update(
      { password: password1 },
      { where: { email } }
    );
    await OTP.destroy({ where: { email } });
    return user;
  } catch (error) {
    console.log('Error in update_password_service:', error);
    throw new Error("Invalid OTP");
  }
};

const forgot_password_service = async (payload) => {
  const { email } = payload;

  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new Error("User not Found");
  }
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otp_model = await OTP.create({ email, otp });

  try {
    const template = resetPasswordEmailTemplate(user.name, otp);
    const mailOptions = {
      from: '"EquiOS" <affan@equios.co>',
      to: email,
      subject: template.subject,
      text: template.text,
    };
    await transporter.sendMail(mailOptions);
    return otp;
  } catch (error) {
    console.log(error);
    throw new Error("Failed to Send Reset Email");
  }
};

const admin_login_service = async (payload) => {
  const { email, password } = payload;
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new Error("User not Found");
  }
  if (user.user_type != "Admin") {
    throw new Error("User is not an Admin");
  }
  if (password != user.password) {
    throw new Error("Invalid Password");
  }
  const token = jwt.sign({ id: user.id, email: user.email, user_type: user.user_type }, "1234567890", { expiresIn: "1h" });
  return user;
}

module.exports = {
  user_check_service,
  user_register_service,
  get_riders_service,
  update_password_service,
  forgot_password_service,
  admin_login_service
};
