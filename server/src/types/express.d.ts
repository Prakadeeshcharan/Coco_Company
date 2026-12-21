import type { TokenPayload } from "../utils/jwt.ts";

declare global{
    namespace Express {
        interface User extends TokenPayload {}
    }
}