import { Resend } from 'resend'

interface SendEmailOptions {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    // Dev mode: log email to console
    console.log('--- DEV EMAIL ---')
    console.log(`To: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(`Body: ${html}`)
    console.log('--- END EMAIL ---')
    return { success: true, dev: true }
  }

  const resend = new Resend(apiKey)

  const { data, error } = await resend.emails.send({
    from: 'Pocket CRM <noreply@pocket-crm.com>',
    to,
    subject,
    html,
  })

  if (error) {
    console.error('Resend email error:', error)
    throw new Error(`Failed to send email: ${error.message}`)
  }

  return { success: true, id: data?.id }
}
