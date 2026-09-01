// Create a custom error tool by extending JavaScript's built-in master Error class
export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;
  // The constructor runs automatically to accept our custom text message and HTTP number code
  constructor(message:string, statusCode:number) {
    // Pass the incoming text message straight down to the native parent Error engine
    super(message);

    // Stamp the custom numeric HTTP status code (e.g. 400, 404) directly onto this error object
    this.statusCode = statusCode;

    // If code starts with "4", set status text label to "fail" (client bug), else set to "error" (server crash)
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    // Mark as true to tell our middleware this is a safe, expected business error, not a severe code crash
    this.isOperational = true;

    // Hide this utility setup file from the log so the terminal track points straight to our real bug line
    Error.captureStackTrace(this, this.constructor);
  }
}
