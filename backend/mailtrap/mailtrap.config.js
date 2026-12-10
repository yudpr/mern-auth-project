import { MailtrapClient } from "mailtrap"

const token = process.env.MAILTRAP_TOKEN
const isSandbox = process.env.NODE_ENV !== "production"

// Email is optional: without a token the client is null and the mail helpers
// skip sends, so the auth flow still works locally without Mailtrap.
export const mailtrapClient = token
  ? new MailtrapClient({
      token,
      sandbox: isSandbox,
      testInboxId: isSandbox ? Number(process.env.MAILTRAP_INBOX_ID) : undefined
    })
  : null

export const sender = {
  email: "hello@demomailtrap.co", // replace with verified domain in production
  name: "MERN Auth App",
}