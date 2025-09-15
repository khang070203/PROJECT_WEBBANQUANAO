const customerService = require('../services/CustomerService');

let register = async (req, res, next) => {
    const { email, password, customer_name, phone_number } = req.body;
    if (!email || !password || !customer_name || !phone_number) {
        return res.status(400).send({ message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    try {
        const { accessToken, accessTokenExpires, refreshToken } = await customerService.register(email, password, customer_name, phone_number);
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            path: '/',
            sameSite: 'strict',
        });
        return res.send({
            access_token: accessToken,
            access_token_expires: accessTokenExpires,
        });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi xảy ra vui lòng thử lại' });
    }
}

let login = async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send({ message: 'Email hoặc Mật khẩu không đúng' });

    try {
        const { accessToken, accessTokenExpires, refreshToken } = await customerService.login(email, password);
        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            path: '/',
            sameSite: 'strict',
        });
        return res.send({
            access_token: accessToken,
            access_token_expires: accessTokenExpires,
        });
    } catch (err) {
        console.log(err);
        return res.status(401).send({ message: 'Email hoặc Mật khẩu không đúng' });
    }
}

let logout = async (req, res, next) => {
    res.clearCookie('refresh_token');
    return res.send({ message: 'Đăng xuất thành công' });
}

let getInfor = async (req, res, next) => {
    const customerId = req.token.customer_id;
    if (!customerId) return res.status(400).send({ message: 'Access Token không hợp lệ' });

    try {
        const customerInfo = await customerService.getInfor(customerId);
        res.send(customerInfo);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi xảy ra, vui lòng thử lại' });
    }
}

let update = async (req, res, next) => {
    const customerId = req.token.customer_id;
    const { customer_name, phone_number, address } = req.body;
    if (!customerId || !customer_name || !phone_number || !address) {
        return res.status(400).send({ message: 'Trường thông tin không hợp lệ' });
    }

    try {
        const updatedInfo = await customerService.update(customerId, customer_name, phone_number, address);
        res.send(updatedInfo);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Có lỗi xảy ra, vui lòng thử lại' });
    }
}

let refreshAccessToken = async (req, res, next) => {
    const refreshToken = req.cookies?.refresh_token;
    if (!refreshToken) return res.status(400).send({ message: 'Refresh Token không hợp lệ' });

    try {
        const { newAccessToken, newAccessTokenExpires, newRefreshToken } = await customerService.refreshAccessToken(refreshToken);

        res.cookie('refresh_token', newRefreshToken, {
            httpOnly: true,
            path: '/',
            sameSite: 'strict',
        });

        return res.send({
            access_token: newAccessToken,
            access_token_expires: newAccessTokenExpires,
        });
    } catch (err) {
        console.log(err);
        return res.status(400).send({ message: 'Refresh Token không hợp lệ' });
    }
}

module.exports = {
    register,
    login,
    logout,
    getInfor,
    update,
    refreshAccessToken
};
