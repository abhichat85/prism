'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export type PostDatum = { title: string; views: number; visitors: number };

export function PostBarChart({ data }: { data: PostDatum[] }) {
  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 36)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
        <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text-4)' }} tickLine={false} axisLine={false} />
        <YAxis
          type="category"
          dataKey="title"
          tick={{ fontSize: 11, fill: 'var(--text-2)' }}
          tickLine={false}
          axisLine={false}
          width={140}
        />
        <Tooltip
          contentStyle={{ background: 'var(--surface-3)', border: 'none', borderRadius: 8, fontSize: 12, color: 'var(--text-1)' }}
        />
        <Bar dataKey="views" fill="var(--accent-glow)" radius={[0, 4, 4, 0]} barSize={16} name="Views" />
        <Bar dataKey="visitors" fill="var(--success)" radius={[0, 4, 4, 0]} barSize={16} name="Visitors" />
      </BarChart>
    </ResponsiveContainer>
  );
}
