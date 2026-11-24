import jwt from "jsonwebtoken";
import { createNewSession } from "../models/session/SessionModel.js";
import { updateUser } from "../models/user/UserModel.js";

//access token: short-lived, renewed silently by the frontend using the refresh token
const ACCESS_JWT_EXPIRY_MS = 15 * 60 * 1000; //15 min
//refresh token: how long a user stays logged in without signing in again
const REFRESH_JWT_EXPIRES_IN = "30d";

//generate accessJWT
export const createAccessJWT = async (email) => {
  //create
  const token = jwt.sign({ email }, process.env.ACCESSJWT_SECRET, {
    expiresIn: ACCESS_JWT_EXPIRY_MS / 1000, //seconds
  });

  //store (session lives exactly as long as the token)
  const obj = {
    token,
    association: email,
    expire: new Date(Date.now() + ACCESS_JWT_EXPIRY_MS),
  };

  const newSession = await createNewSession(obj);
  return newSession?._id ? token : null;
};

//decode accessJWT

export const verifyAccessJWT = (token) => {
  try {
    console.log(token);
    return jwt.verify(token, process.env.ACCESSJWT_SECRET);
  } catch (error) {
    console.log(error);
    return error.message;
  }
};

//generate refreshJWT

export const createRefreshJWT = async (email) => {
  //create
  const refreshJWT = jwt.sign({ email }, process.env.REFRESHJWT_SECRET, {
    expiresIn: REFRESH_JWT_EXPIRES_IN,
  });

  //store
  const user = await updateUser({ email }, { refreshJWT });
  return user?._id ? refreshJWT : null;
};

//decode refreshJWT
export const verifyRefreshJWT = (token) => {
  try {
    console.log(token);
    return jwt.verify(token, process.env.REFRESHJWT_SECRET);
  } catch (error) {
    console.log(error);
    return error.message;
  }
};

export const getJwts = async (email) => {
  return {
    accessJWT: await createAccessJWT(email),
    refreshJWT: await createRefreshJWT(email),
  };
};
