const bcrypt = require('bcrypt');
const User = require('../models/user');
const Role = require('../models/role');
const Customer_Info = require('../models/customer_info');

// Lấy danh sách người dùng
let listUsers = async () => {
    try {
        const users = await User.findAll({
            attributes: ['user_id', 'email'], // Chỉ lấy email và user_id
            include: [
                {
                    model: Role,
                    attributes: ['role_id', 'role_name'], // Lấy thông tin role
                },
                {
                    model: Customer_Info, // Thêm thông tin từ Customer_Info
                    attributes: ['customer_info_id', 'customer_name', 'phone_number', 'address'] // Lấy các trường cần thiết từ Customer_Info
                }
            ]
        });
        return users;
    } catch (err) {
        console.log(err);
        throw new Error('Gặp lỗi khi tải danh sách người dùng');
    }
};

const createUser = async (email, password, role_id, customer_name, phone_number) => {
    // Kiểm tra nếu email đã tồn tại
    let user = await User.findOne({ where: { email, role_id } });
    if (user) {
        throw new Error('Email đã tồn tại');
    }

    // Mã hóa mật khẩu
    let hashPassword = bcrypt.hashSync(password, 10);

    // Tạo người dùng mới
    let newUser = await User.create({ email, password: hashPassword, role_id });

    // Nếu là customer, tạo thông tin khách hàng
    await Customer_Info.create({ user_id: newUser.user_id, customer_name, phone_number });

    return newUser;
};

const updateUser = async (user_id, email, password, role_id, customer_name, phone_number) => {
    // Tìm người dùng theo user_id
    let updatedUser = await User.findByPk(user_id);
    if (!updatedUser) {
        throw new Error('User không tồn tại');
    }

    // Cập nhật các trường của người dùng
    updatedUser.email = email || updatedUser.email;
    updatedUser.password = password ? bcrypt.hashSync(password, 10) : updatedUser.password;
    updatedUser.role_id = role_id || updatedUser.role_id;

    await updatedUser.save();

    // Nếu là customer, cập nhật thông tin khách hàng
    let customerInfo = await Customer_Info.findOne({ where: { user_id } });
    if (customerInfo) {
        customerInfo.customer_name = customer_name || customerInfo.customer_name;
        customerInfo.phone_number = phone_number || customerInfo.phone_number;
        await customerInfo.save();
    } else {
        await Customer_Info.create({ user_id, customer_name, phone_number });
    }

    return updatedUser;
};
let getDetailUser = async (userId) => {
    try {
        const user = await User.findOne({
            where: { user_id: userId }, // Tìm theo user_id
            attributes: ['user_id', 'email'], // Lấy email và user_id
            include: [
                {
                    model: Role,
                    attributes: ['role_id', 'role_name'], // Lấy thông tin role
                },
                {
                    model: Customer_Info,
                    attributes: ['customer_info_id', 'customer_name', 'phone_number', 'address'] // Lấy các trường cần thiết từ Customer_Info
                }
            ]
        });

        // Nếu không tìm thấy người dùng, trả về lỗi
        if (!user) {
            throw new Error('Không tìm thấy người dùng với user_id: ' + userId);
        }

        return user;
    } catch (err) {
        console.log(err);
        throw new Error('Gặp lỗi khi tải thông tin chi tiết người dùng');
    }
};

module.exports = {
    listUsers,
    createUser,
    updateUser,
    getDetailUser
};
