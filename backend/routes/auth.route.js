const express = require("express");
const { user_check, user_register, get_riders, update_password, forgot_password, admin_login } = require("../controller/auth.controller");

const AuthRouter = express.Router();


AuthRouter.post('/user_check', user_check);
AuthRouter.post('/user_register', user_register);
AuthRouter.get('/get_riders', get_riders);
AuthRouter.post('/forgot_password', forgot_password);
AuthRouter.patch('/update_password', update_password);
AuthRouter.post('/admin_login', admin_login);

module.exports = AuthRouter;