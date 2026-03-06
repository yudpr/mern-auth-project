import { mailtrapClient, sender } from "./mailtrap.config.js"
import { VERIFICATION_EMAIL_TEMPLATE } from "./mailtrap.template.js"

export const sendVerificationEmail = async (email, verificationToken) => {
  const recipient = [ { email } ]
  
  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Verify Your Email",
      text: `Your verification code is: ${verificationToken}.` ,
      html: VERIFICATION_EMAIL_TEMPLATE.replace("{verificationToken}", verificationToken),
      category: "Email Verification"
    })
    console.log("Verification email sent successfully:\n", response)
  } catch (error) {
    console.error("Failed to send verification email:\n", error)
    throw new Error(error.message)
  }
}