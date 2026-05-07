interface ContactPayload {
  name: string;
  email: string;
  company?: string;
  message: string;
}

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL ?? 'hello@praxiomai.xyz';
  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? 'noreply@praxiomai.xyz';

  if (!apiKey) {
    return Response.json({ error: 'Email service not configured' }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as ContactPayload | null;

  if (!body || !body.name || !body.email || !body.message) {
    return Response.json({ error: 'name, email, and message are required' }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return Response.json({ error: 'Invalid email' }, { status: 400 });
  }

  const subject = `New PRISM contact from ${body.name}${body.company ? ` (${body.company})` : ''}`;
  const html = `
    <p><strong>Name:</strong> ${escape(body.name)}</p>
    <p><strong>Email:</strong> ${escape(body.email)}</p>
    ${body.company ? `<p><strong>Company:</strong> ${escape(body.company)}</p>` : ''}
    <p><strong>Message:</strong></p>
    <p>${escape(body.message).replace(/\n/g, '<br/>')}</p>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: body.email,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    return Response.json({ error: `Resend rejected: ${text}` }, { status: 502 });
  }

  return Response.json({ ok: true });
}

function escape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
