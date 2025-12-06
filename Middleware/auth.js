// middlewares/auth.js
import JWT from 'jsonwebtoken';
import User from '../models/user.js';
import ErrorResponse from '../utils/errorResponse.js';

export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return next(new ErrorResponse("Not authorized to access this route!", 401));
    }

    try {
        const decoded = JWT.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) {
            return next(new ErrorResponse("No user found with this id", 404));
        }

        req.user = user;
        next();
    } catch (error) {
        return next(new ErrorResponse("Not authorized to access this route!", 401));
    }
};
export const admin = (req, res, next) => {
    // Middleware này PHẢI được chạy SAU middleware 'protect'.
    // Nếu 'protect' thành công, req.user sẽ chứa thông tin người dùng.

    // Giả định rằng Model User của bạn có trường 'isAdmin: Boolean'
    if (req.user && req.user.isAdmin) {
        next(); // Người dùng là Admin, cho phép tiếp tục
    } else {
        // Người dùng không đủ quyền
        return next(new ErrorResponse("Not authorized as an admin!", 403));
    }
};