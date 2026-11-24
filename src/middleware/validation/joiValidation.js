import Joi from "joi";
import { responseClient } from "../responseClient.js";
import { deleteImageFile, getBookImageUrl } from "../uploadMiddleware.js";

export const validateData = ({ req, res, next, obj }) => {
  //create schema or rules
  const schema = Joi.object(obj);

  //pass your data, req.body, to the schema
  const { value, error } = schema.validate(req.body);
  console.log(value);

  if (error) {
    //don't keep an uploaded image for a rejected request
    req.file && deleteImageFile(getBookImageUrl(req.file));

    return responseClient({
      req,
      res,
      message: error.message,
      statusCode: 400,
    });
  }

  next();
  //if Pass go next() or response error from here
};
