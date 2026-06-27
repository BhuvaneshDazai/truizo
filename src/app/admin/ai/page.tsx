'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function AdminAI() {
  return (
    <div>
      <div className="mb-8"><h1 className="font-display text-4xl mb-2">AI Assistant</h1><p className="text-muted-foreground">Manage knowledge base and view chat logs</p></div>
      <KnowledgeBase />
      <ChatLogs />
    </div>
  );
}

function KnowledgeBase() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const load = () => createClient().from('ai_knowledge_base').select('*').order('priority', { ascending: false }).then(({ data }) => setItems(data || []));
  useEffect(() => { load(); }, []);

  const save = async (form: any) => {
    const payload = { ...form, keywords: form.keywords?.split(',').map((k: string) => k.trim()).filter(Boolean) };
    let error;
    if (editing?.id) ({ error } = await createClient().from('ai_knowledge_base').update(payload).eq('id', editing.id));
    else ({ error } = await createClient().from('ai_knowledge_base').insert(payload));
    if (error) return toast.error(error.message);
    toast.success('Saved'); setOpen(false); setEditing(null); load();
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl">Knowledge Base ({items.length})</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={() => setEditing(null)}><Plus className="w-4 h-4" /> Add Entry</Button></DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>{editing?.id ? 'Edit' : 'New'} KB Entry</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget)) as any; data.priority = parseInt(data.priority) || 0; save(data); }} className="space-y-4">
              <Input name="title" placeholder="Title *" required defaultValue={editing?.title} />
              <Input name="question" placeholder="Question *" required defaultValue={editing?.question} />
              <Textarea name="answer" placeholder="Answer *" rows={4} required defaultValue={editing?.answer} />
              <div className="grid grid-cols-2 gap-4">
                <Input name="intent" placeholder="Intent (e.g. shipping)" defaultValue={editing?.intent} />
                <Input name="priority" type="number" placeholder="Priority" defaultValue={editing?.priority || 0} />
              </div>
              <Input name="keywords" placeholder="Keywords (comma-separated)" defaultValue={editing?.keywords?.join(', ')} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={editing?.is_active !== false} /> Active</label>
              <Button type="submit">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="bg-background border divide-y">
        {items.map(i => (
          <div key={i.id} className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium">{i.title}</p>
                  <span className="text-xs bg-secondary px-2 py-0.5">{i.intent || 'general'}</span>
                  <span className="text-xs text-muted-foreground">P{i.priority}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{i.answer}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing(i); setOpen(true); }} className="p-2 hover:bg-secondary"><Edit className="w-4 h-4" /></button>
                <button onClick={async () => { await createClient().from('ai_knowledge_base').delete().eq('id', i.id); load(); }} className="p-2 hover:bg-destructive hover:text-white"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  useEffect(() => {
    createClient().from('ai_chat_logs').select('*').order('created_at', { ascending: false }).limit(50).then(({ data }) => setLogs(data || []));
  }, []);

  return (
    <div>
      <h2 className="font-display text-xl mb-4 flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Recent Conversations</h2>
      <div className="bg-background border divide-y max-h-[600px] overflow-y-auto">
        {logs.length === 0 ? <p className="p-8 text-center text-muted-foreground">No conversations yet</p> :
        logs.map(l => (
          <div key={l.id} className="p-4 space-y-2">
            <p className="text-sm"><span className="text-xs uppercase tracking-widest text-muted-foreground mr-2">User</span> {l.user_message}</p>
            <p className="text-sm bg-secondary p-3"><span className="text-xs uppercase tracking-widest text-muted-foreground mr-2">AI</span> {l.ai_response}</p>
            <p className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>
    </div>
  );
}