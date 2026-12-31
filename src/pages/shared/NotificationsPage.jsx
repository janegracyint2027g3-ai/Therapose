import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DEMO_NOTIFICATIONS } from '@/services/demoData';

export function NotificationsPage({ role = 'admin' }) {
  const initial = DEMO_NOTIFICATIONS.filter(
    (n) => n.audience === 'both' || n.audience === role
  );
  const [items, setItems] = useState(initial);
  const [category, setCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = items.filter((i) => category === 'All' || i.category === category);
  const unreadCount = items.filter((i) => !i.read).length;

  const markAllRead = () => setItems((prev) => prev.map((i) => ({ ...i, read: true })));
  const toggleRead = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: !i.read } : i)));

  return (
    <div className="space-y-6">
      <DemoBanner />
      <PageHeader
        title="Notifications"
        description={`Stay updated on posture safety cues, appointments, and wearable syncs. (${unreadCount} unread)`}
        actions={
          <Button variant="outline" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck className="h-4 w-4" />
            <span>Mark All Read</span>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`h-9 rounded-full border px-4 text-xs font-semibold transition-colors ${
              category === cat
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((n) => (
          <Card
            key={n.id}
            className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between ${
              !n.read ? 'border-primary/40 bg-primary/5' : ''
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ai/12 text-ai">
                <Bell className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-main sm:text-base">{n.title}</h3>
                  {!n.read && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                      New
                    </span>
                  )}
                </div>
                <p className="text-sm text-secondary">{n.message}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-secondary">
                  <StatusBadge status={n.severity} label={n.category} showIcon={false} />
                  <span>{n.time}</span>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => toggleRead(n.id)}>
              {n.read ? 'Mark Unread' : 'Mark Read'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
