const bcrypt = require('bcrypt');
const User = require('../models/user');

let register = async (email, password) => {
    let admin = await User.findOne({ where: { email, role_id: 1 } });
    if (admin) throw new Error("Email đã tồn tại");

    try {
        let hashPassword = bcrypt.hashSync(password, 10);
        let newAdmin = { email: email, password: hashPassword, role_id: 1 };
        return await User.create(newAdmin);
    } catch (err) {
        throw new Error("Có lỗi trong quá trình tạo tài khoản vui lòng thử lại");
    }
}

let login = async (email, password) => {
    try {
        let admin = await User.findOne({ where: { email, role_id: 1 } });
        if (!admin) throw new Error("Email không chính xác");

        let isPasswordValid = bcrypt.compareSync(password, admin.password);
        if (!isPasswordValid) throw new Error("Mật khẩu không chính xác");

        return { email: admin.email };
    } catch (err) {
        // You can log the error to the console or a logging service here if needed
        console.log('Login Error:', err.message);
        throw new Error('Đã xảy ra lỗi khi đăng nhập'); // Provide a more generic error message
    }
}


module.exports = {
    register,
    login
};
