import Link from 'next/link';

export default function HomePage() {
  return (
    <main style={{ padding: '4rem', fontFamily: 'system-ui' }}>
      <h1>PRISM CMS</h1>
      <p>Content operating system. Authors, head to the admin panel.</p>
      <Link href="/admin">→ Open Admin</Link>
    </main>
  );
}
