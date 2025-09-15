const userService = require('../services/UserService');

// Lấy danh sách người dùng
let listUser = async (req, res, next) => {
    try {
        const users = await userService.listUsers();
        return res.status(200).send(users);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
};
let getDetailUser = async (req, res, next) => {
    try {
        const { userId } = req.params; // Lấy userId từ tham số URL
        
        // Kiểm tra xem userId có hợp lệ không (không phải undefined, null hoặc chuỗi rỗng)
        if (!userId) {
            return res.status(400).send({ message: 'user_id không hợp lệ' }); // Trả về lỗi nếu không có userId
        }

        const user = await userService.getDetailUser(userId); // Gọi service để lấy thông tin người dùng
        if (!user) {
            return res.status(404).send({ message: 'Không tìm thấy người dùng với user_id: ' + userId });
        }
        return res.status(200).send(user);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
};


let createUser = async (req, res, next) => {
    const { email, password, role_id, customer_name, phone_number } = req.body;

    try {
        const newUser = await userService.createUser(email, password, role_id, customer_name, phone_number);
        return res.status(201).send(newUser);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
};

// Cập nhật thông tin người dùng
let updateUser = async (req, res, next) => {
    const { user_id } = req.params;
    const { email, password, role_id, customer_name, phone_number } = req.body;

    try {
        const updatedUser = await userService.updateUser(user_id, email, password, role_id, customer_name, phone_number);
        return res.status(200).send(updatedUser);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
};

module.exports = {
    listUser,
    createUser,
    updateUser,
    getDetailUser
};
