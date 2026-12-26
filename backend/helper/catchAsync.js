const catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next))
      .then((data) => {
        res.status(200).json({
          success: true,
          data: data
        });
      })
      .catch((err) => {
        console.error(err);  // Log the error for debugging
  
        // Default to internal server error if status code is not set
        const statusCode = err.statusCode || err.response?.status || 500;
        const message = err.response?.data?.message || err.message || "Internal Server Error";
  
        res.status(statusCode).json({
          success: false,
          status: statusCode,
          message: message
        });
  
        next(err);
      });
  };
  
  module.exports = catchAsync;
  