// Accept your original controller function code block as an input parameter variable named 'params'
export const catchAsync = (params) => {
  // Return a standard, clean Express middleware function wrapper layout (req, res, next)
  return (req, res, next) => {
    // Execute your controller logic asynchronously, catch any unexpected slips, and automatically throw them to next()
    params(req, res, next).catch(next);
  };
};
