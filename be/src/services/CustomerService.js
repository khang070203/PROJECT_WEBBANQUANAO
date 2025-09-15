const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { jwtDecode } = require('jwt-decode');
const User = require('../models/user');
const Customer_Info = require('../models/customer_info');

// Đăng ký
let register = async (email, password, customer_name, phone_number) => {
    let customer = await User.findOne({ where: { email, role_id: 2 } });
    if (customer) throw new Error('Email đã tồn tại');

    let hashPassword = bcrypt.hashSync(password, 10);
    let newCustomer = await User.create({ email, password: hashPassword, role_id: 2 });
    await Customer_Info.create({ user_id: newCustomer.user_id, customer_name, phone_number });

    const accessToken = jwt.sign(
        { customer_id: newCustomer.user_id },
        process.env.ACCESSTOKEN_SECRET_KEY,
        { expiresIn: process.env.ACCESSTOKEN_EXPIRES_IN }
    );

    const { exp } = jwtDecode(accessToken);
    const accessTokenExpires = exp;

    const refreshToken = jwt.sign(
        { customer_id: newCustomer.user_id },
        process.env.REFRESHTOKEN_SECRET_KEY,
        { expiresIn: process.env.REFRESHTOKEN_EXPIRES_IN }
    );

    return { accessToken, accessTokenExpires, refreshToken };
}

// Đăng nhập
let login = async (email, password) => {
    let customer = await User.findOne({ where: { email, role_id: 2 } });
    if (!customer) throw new Error('Email hoặc Mật khẩu không đúng');

    let isPasswordValid = bcrypt.compareSync(password, customer.password);
    if (!isPasswordValid) throw new Error('Email hoặc Mật khẩu không đúng');

    const accessToken = jwt.sign(
        { customer_id: customer.user_id },
        process.env.ACCESSTOKEN_SECRET_KEY,
        { expiresIn: process.env.ACCESSTOKEN_EXPIRES_IN }
    );

    const { exp } = jwtDecode(accessToken);
    const accessTokenExpires = exp;

    const refreshToken = jwt.sign(
        { customer_id: customer.user_id },
        process.env.REFRESHTOKEN_SECRET_KEY,
        { expiresIn: process.env.REFRESHTOKEN_EXPIRES_IN }
    );

    return { accessToken, accessTokenExpires, refreshToken };
}

// Đăng xuất
let logout = () => {
    return 'Đăng xuất thành công';
}

// Lấy thông tin người dùng
let getInfor = async (customerId) => {
    let customer = await User.findOne({
        where: { user_id: customerId, role_id: 2 },
        include: [
            { model: Customer_Info, attributes: ['customer_name', 'phone_number', 'address'] },
        ]
    });

    return {
        email: customer.email,
        customer_name: customer.Customer_Info.customer_name,
        phone_number: customer.Customer_Info.phone_number,
        address: customer.Customer_Info.address,
    };
}

// Cập nhật thông tin người dùng
let update = async (customerId, customer_name, phone_number, address) => {
    let customer = await User.findOne({ where: { user_id: customerId, role_id: 2 } });
    if (!customer) throw new Error('Customer không tồn tại');

    const numberUpdate = await Customer_Info.update(
        { customer_name, phone_number, address },
        { where: { user_id: customerId } }
    );

    if (numberUpdate) {
        return { customer_name, phone_number, address };
    } else {
        throw new Error('Có lỗi xảy ra, vui lòng thử lại');
    }
}

// Refresh access token
let refreshAccessToken = async (refreshToken) => {
    const { iat, exp, ...payload } = jwt.verify(refreshToken, process.env.REFRESHTOKEN_SECRET_KEY);

    const newAccessToken = jwt.sign(
        payload,
        process.env.ACCESSTOKEN_SECRET_KEY,
        { expiresIn: process.env.ACCESSTOKEN_EXPIRES_IN }
    );

    const decode = jwtDecode(newAccessToken);
    const newAccessTokenExpires = decode.exp;

    const newRefreshToken = jwt.sign(
        payload,
        process.env.REFRESHTOKEN_SECRET_KEY,
        { expiresIn: process.env.REFRESHTOKEN_EXPIRES_IN }
    );

    return { newAccessToken, newAccessTokenExpires, newRefreshToken };
}

module.exports = {
    register,
    login,
    logout,
    getInfor,
    update,
    refreshAccessToken,
};
