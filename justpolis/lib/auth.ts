import jwt from 'jsonwebtoken';
export function sign(payload:any){ return jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn:'12h' }); }
export function verify(token:string){ return jwt.verify(token, process.env.JWT_SECRET as string); }
