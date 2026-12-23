import { Resend } from "resend";
import { env } from "../config/env.js";

const resend = new Resend(env.RESEND_API_KEY);
export const sendOtp = async(
    to : string,
    otp : string,
    purpose : "verifyEmail" | "passwordReset" | "confirmOrder"
) : Promise<void> =>{
    const isVerify = purpose==="verifyEmail";
    const subject = isVerify ? "Verify your Email - Coco Company" : "Reset your password - Coco Company";
    const heading = isVerify ? "Verify your Email" : "Reset your password";
    const description = isVerify ? "Please use the code below to verify your email and continue creating your Coco Company account"
    : "Please use the code below to reset your Coco Company account password";
    const {error} = await resend.emails.send({
        from : env.EMAIL_FROM,
        to : [to],
        subject,
        html : `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 440px; margin: 0 auto; padding: 32px 24px; color: #1a1a1a;">
            <p style="margin: 0 0 24px; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #5c4033;">
            Coco Company
            </p>
            <h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 600; color: #111111;">
            ${heading}
            </h2>
            <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.5; color: #555555;">
            ${description}
            </p>
            <div style="text-align: center; margin: 24px 0;">
            <span style="display: inline-block; background-color: #d7c3b2; color: #111111; font-size: 32px; font-weight: 700; letter-spacing: 8px; padding: 14px 28px 14px 36px; border-radius: 6px;">
                ${otp}
            </span>
            </div>
            <p style="margin: 24px 0 0; font-size: 12px; line-height: 1.5; color: #777777;">
            This code expires in 5 minutes. If you didn't request this, you can safely ignore this email.
            </p>
        </div>
        `,
    });
    if(error){
        throw new Error(`Failed to send email : ${error.message}`);
    }
};