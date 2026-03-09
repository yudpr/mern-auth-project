import { MailtrapClient } from "mailtrap"

const isSandbox = process.env.NODE_ENV !== "production"

export const mailtrapClient = new MailtrapClient({
  token: process.env.MAILTRAP_TOKEN,
  sandbox: isSandbox,
  testInboxId: isSandbox? Number(process.env.MAILTRAP_INBOX_ID): undefined
})

export const sender = {
  email: "hello@demomailtrap.co", // replace with verified domain in production
  name: "MERN Auth App",
}