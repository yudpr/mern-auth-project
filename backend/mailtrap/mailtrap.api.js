import { mailtrapClient, sender } from "./mailtrap.config.js"
import { VERIFICATION_EMAIL_TEMPLATE, PASSWORD_RESET_REQUEST_TEMPLATE, PASSWORD_RESET_SUCCESS_TEMPLATE } from "./mailtrap.template.js"

export const sendVerificationEmail = async (email, verificationToken) => {
  if (!mailtrapClient) {
    console.warn(`[mail] MAILTRAP_TOKEN is not set; skipped verification email to ${email}.`)
    return
  }
  const recipient = [ { email } ]
  
  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Verify Your Email",
      text: `Your verification code is: ${verificationToken}.` ,
      html: VERIFICATION_EMAIL_TEMPLATE.replace("{verificationToken}", verificationToken),
      category: "email-verification"
    })
    console.log("Verification email sent successfully:\n", response)
  } catch (error) {
    console.error("Failed to send verification email:\n", error)
    throw new Error(error.message)
  }
}

export const sendWelcomeEmail = async (email, name) => {
  if (!mailtrapClient) {
    console.warn(`[mail] MAILTRAP_TOKEN is not set; skipped welcome email to ${email}.`)
    return
  }
  const recipient = [ { email } ]
  
  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      template_uuid: "5232087a-3e85-480d-b346-2e3e97ec224e",
      template_variables: {
        "name": name
      }
    })  
    console.log("Welcome Email sent successfully:\n", response)
  } catch (error) {
    console.error("Failed to send Welcome Email:\n", error)
    throw new Error(error.message)
  }
}

export const sendPasswordResetEmail = async (email, passwordResetLink) => {
  if (!mailtrapClient) {
    console.warn(`[mail] MAILTRAP_TOKEN is not set; skipped password reset email to ${email}.`)
    return
  }
  const recipient = [ { email } ]
  
  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Password Reset Request",
      text: `Your password reset link is: ${passwordResetLink}` ,
      html: PASSWORD_RESET_REQUEST_TEMPLATE.replace("{passwordResetLink}", passwordResetLink),
      category: "password-reset"
    })
    console.log("Password reset email sent successfully:\n", response)
  } catch (error) {
    console.error("Failed to send password reset email:\n", error)
    throw new Error(error.message)
  }
}

export const sendPasswordChangeSuccessfulEmail = async (email) => {
  if (!mailtrapClient) {
    console.warn(`[mail] MAILTRAP_TOKEN is not set; skipped password change email to ${email}.`)
    return
  }
  const recipient = [ { email } ]

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Password Successfully Changed",
      text: `Your password has successfully changed.` ,
      html: PASSWORD_RESET_SUCCESS_TEMPLATE,
      category: "password-reset"
    })
    console.log("Password change successful email sent successfully:\n", response)
  } catch (error) {
    console.error("Failed to send password change successful email:\n", error)
    throw new Error(error.message)
  }
}