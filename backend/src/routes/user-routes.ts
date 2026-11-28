import { Router } from 'express';
import { userLogin, userLogout, userSignup, verifyUser } from '../controllers/user-controllers.js';
import { verifyToken } from '../utils/token-manager.js';
import { loginValidator, signupValidator, validate } from '../utils/validators.js';

const userRoutes = Router();

userRoutes.post('/signup', validate(signupValidator), userSignup);
userRoutes.post('/login', validate(loginValidator), userLogin);
userRoutes.post('/auth-status', verifyToken, verifyUser);
userRoutes.get('/logout', verifyToken, userLogout);

export default userRoutes;
