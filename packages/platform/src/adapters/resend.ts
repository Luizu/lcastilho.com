import { Resend } from "resend";
import type { ContactEmailMessage, ContactSendResult, EmailSender } from "../types";

export class ResendEmailSender implements EmailSender {
  private readonly client: Resend;
  private readonly toEmail: string;
  private readonly fromEmail: string;

  constructor(apiKey: string, toEmail: string, fromEmail: string) {
    this.client = new Resend(apiKey);
    this.toEmail = toEmail;
    this.fromEmail = fromEmail;
  }

  async send(message: ContactEmailMessage): Promise<ContactSendResult> {
    try {
      const result = await this.client.emails.send({
        from: this.fromEmail,
        to: this.toEmail,
        replyTo: message.email,
        subject: `[Portfolio Contact] ${message.name}${message.company ? ` (${message.company})` : ""}`,
        text: [
          `Name: ${message.name}`,
          `Email: ${message.email}`,
          message.company ? `Company: ${message.company}` : null,
          message.roleContext ? `Role Context: ${message.roleContext}` : null,
          `Locale: ${message.locale}`,
          "",
          message.message,
        ]
          .filter((line): line is string => line !== null)
          .join("\n"),
      });

      if (result.error || !result.data?.id) {
        return {
          ok: false,
          code: "PROVIDER_ERROR",
          detail: result.error?.message ?? "Unknown Resend response",
        };
      }
      return { ok: true, messageId: result.data.id };
    } catch (error) {
      return {
        ok: false,
        code: "PROVIDER_ERROR",
        detail: error instanceof Error ? error.message : "Email send failed",
      };
    }
  }
}
