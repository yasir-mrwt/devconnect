import { Request,Response,NextFunction} from "express"
// Accept your original controller function code block as an input parameter variable named 'params'
export const catchAsync = (params:(req: Request, res:Response, next:NextFunction)=>Promise<void>) => {
  // Return a standard, clean Express middleware function wrapper layout (req, res, next)
  return (req: Request, res:Response, next:NextFunction) => {
    // Execute your controller logic asynchronously, catch any unexpected slips, and automatically throw them to next()
    params(req, res, next).catch(next);
  };
};
