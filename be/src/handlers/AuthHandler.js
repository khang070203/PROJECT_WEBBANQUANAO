const authService = require('../services/AuthService'); // Import service layer

let register = async (req, res, next) => {
    let email = req.body.email;
    if (email === undefined) return res.status(400).send('Trường email không tồn tại');
    
    let password = req.body.password;
    if (password === undefined) return res.status(400).send('Trường password không tồn tại');

    try {
        let newAdmin = await authService.register(email, password);
        res.send(newAdmin);
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
}

let login = async (req, res, next) => {
    let email = req.body.email;
    if (email === undefined) return res.status(400).send('Trường email không tồn tại');
    
    let password = req.body.password;
    if (password === undefined) return res.status(400).send('Trường password không tồn tại');

    try {
        let admin = await authService.login(email, password);
        res.send(admin);
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
}

module.exports = {
    register,
    login
};
