import * as authService from "./auth.service.js";

export const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const user = await authService.signup({ username, email, password });
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err); 
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });

 
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,   // JavaScript cannot access this cookie
      secure: false,    
      sameSite: "lax", 
      maxAge: 30 * 24 * 60 * 60 * 1000, 
    });

    res.json({
      success: true,
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
  
    const incomingRefreshToken = req.cookies?.refreshToken;
    const result = await authService.refresh(incomingRefreshToken);

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({ success: true, accessToken: result.accessToken });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
   
    const user = await authService.getMe(req.user.id);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};