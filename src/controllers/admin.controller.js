const adminService = require('../services/admin.service');

const login = async (req, res, next) => {
  try {
    const { token, admin } = await adminService.loginAdmin(req.body);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { admin },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { login };
