import { env } from "./config/env.js";
import app from "./app.js";
const PORT = env.PORT || 3000;
app.listen(PORT,()=>{
    console.log("yes sir, listening as always on da 3000");
});