
//we target the global express namespace module
declare global { 
    namespace Express { 
     //we add a user property to the Request interface
    interface Request { 
        //we check if its user property or not and then add values for it 
        user?: {
            id: string;
            email: string;
        };
    }
}}
//export it globally 
export { };