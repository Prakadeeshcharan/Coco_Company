import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { env } from "./env.js";
import { User } from "../models/User.model.js";
passport.use(
    new GoogleStrategy({
        clientID : env.GOOGLE_CLIENT_ID,
        clientSecret : env.GOOGLE_CLIENT_SECRET,
        callbackURL : env.GOOGLE_CLIENT_CALLBACK
    },
    async (_accessToken,_refreshToken,profile,done)=>{
        try{
            const googleId = profile.id;
            const email = profile.emails?.[0]?.value?.toLowerCase();
            const name = profile.displayName;
            const profileUrl = profile.photos?.[0]?.value;
            if(!email){
                return done(new Error("No emails returned from google"),undefined);
            }
            let user = await User.findOne({googleId});
            if(!user){
                user = await User.findOne({email});
                if(user){
                    user.googleId = googleId;
                    if(!user.profilePicture?.url && profileUrl){
                        user.profilePicture = {url : profileUrl};
                    }
                    await user.save();
                }
            }
            if(!user){
                user = await User.create({
                    name,
                    email,
                    googleId,
                    profilePicture : profileUrl ? {url : profileUrl} : undefined
                });
            }
            return done(null,{id : user._id.toString(),role : user.role}); 
        }
        catch(e){
            return done(e as Error,undefined);
        }
      }
    )   
);

export default passport;