'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { Textarea } from '@/components/ui/textarea';
import toast from 'react-hot-toast';

export default function AdminSupport() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [newReply, setNewReply] = useState('');

  const load = () => createClient().from('support_tickets').select('*').order('created_at', { ascending: false }).then(({ data }) => setTickets(data || []));
  useEffect(() => { load(); }, []);

  const openTicket = async (t: any) => {
    setSelected(t);
    const { data } = await createClient().from('support_ticket_replies').select('*').eq('ticket_id', t.id).order('created_at');
    setReplies(data || []);
  };

  const sendReply = async () => {
    if (!newReply.trim() || !selected) return;
    await createClient().from('support_ticket_replies').insert({ ticket_id: selected.id, message: newReply, is_internal_note: false });
    setNewReply('');
    openTicket(selected);
  };

  const updateStatus = async (id: string, status: string) => {
    await createClient().from('support_tickets').update({ status }).eq('id', id);
    toast.success('Status updated'); load();
  };

  return (
    <div>
      <h1 className="font-display text-4xl mb-8">Support Tickets</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
        <div className="bg-background border">
          <div className="p-4 border-b"><p className="text-xs uppercase tracking-widest text-muted-foreground">{tickets.length} tickets</p></div>
          <div className="max-h-[600px] overflow-y-auto divide-y">
            {tickets.length === 0 ? <p className="p-8 text-center text-muted-foreground">No tickets</p> :
            tickets.map(t => (
              <button key={t.id} onClick={() => openTicket(t)} className={`w-full text-left p-4 hover:bg-secondary/50 ${selected?.id === t.id ? 'bg-secondary' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-sm">{t.subject}</p>
                  <Badge variant={t.status === 'open' ? 'destructive' : t.status === 'resolved' ? 'default' : 'outline'}>{t.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{t.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.email} · {new Date(t.created_at).toLocaleDateString('en-IN')}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="bg-background border p-6">
          {!selected ? <p className="text-muted-foreground text-center py-12">Select a ticket</p> : (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-display text-2xl">{selected.subject}</h2>
                  <Badge>{selected.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">From: {selected.name} ({selected.email})</p>
                <p className="mt-4 p-4 bg-secondary text-sm">{selected.message}</p>
              </div>
              <div className="flex gap-2">
                {['open', 'in_progress', 'resolved', 'closed'].map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)} className={`px-3 py-1 text-xs uppercase tracking-wider border ${selected.status === s ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary'}`}>{s.replace('_', ' ')}</button>
                ))}
              </div>
              <div className="border-t pt-4 space-y-3">
                <h3 className="font-medium">Conversation</h3>
                {replies.length === 0 ? <p className="text-sm text-muted-foreground">No replies yet</p> : replies.map(r => (
                  <div key={r.id} className={`p-3 text-sm ${r.admin_id ? 'bg-secondary' : 'bg-blue-50'}`}>
                    <p className="text-xs text-muted-foreground mb-1">{new Date(r.created_at).toLocaleString('en-IN')}</p>
                    {r.message}
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 space-y-2">
                <Textarea placeholder="Type your reply..." rows={4} value={newReply} onChange={e => setNewReply(e.target.value)} />
                <Button onClick={sendReply}>Send Reply</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}