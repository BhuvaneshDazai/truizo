'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useUser } from '@/hooks/use-user';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';
import { useEffect } from 'react';

export function ReviewsSection({ productId, reviews: initialReviews }: { productId: string; reviews: any[] }) {
  const { user } = useUser();
  const [reviews, setReviews] = useState(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setReviews(initialReviews); }, [initialReviews]);

  const submitReview = async () => {
    if (!user) { toast.error('Please log in'); return; }
    if (!comment) return toast.error('Please add a comment');
    setSubmitting(true);
    const supabase = createClient();
    const { data, error } = await supabase.from('reviews').insert({
      product_id: productId, user_id: user.id, rating, title, comment,
      is_verified_purchase: false, is_approved: false,
    }).select('*, user:users(full_name, avatar_url)').single();
    setSubmitting(false);
    if (data) {
      setReviews([data, ...reviews]);
      setShowForm(false); setTitle(''); setComment(''); setRating(5);
      toast.success('Review submitted — awaiting approval');
    } else {
      toast.error(error?.message || 'Failed to submit');
    }
  };

  return (
    <section className="py-16 border-t">
      <div className="container mx-auto px-4 md:px-8 lg:px-16 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-3xl md:text-4xl">Reviews ({reviews.length})</h2>
          {user && <Button variant="outline" onClick={() => setShowForm(!showForm)}>Write a Review</Button>}
        </div>

        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-12 p-6 border space-y-4">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button key={i} onClick={() => setRating(i + 1)}><Star className={`w-6 h-6 ${i < rating ? 'fill-gold-500 text-gold-500' : 'text-muted'}`} /></button>
              ))}
            </div>
            <Input placeholder="Title (optional)" value={title} onChange={e => setTitle(e.target.value)} />
            <Textarea placeholder="Your review" value={comment} onChange={e => setComment(e.target.value)} rows={4} />
            <div className="flex gap-2"><Button onClick={submitReview} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</Button><Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button></div>
          </motion.div>
        )}

        <div className="space-y-6">
          {reviews.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No reviews yet. Be the first to share your thoughts.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="pb-6 border-b">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium">{r.user?.full_name || 'Anonymous'}</p>
                    <p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < r.rating ? 'fill-gold-500 text-gold-500' : 'text-muted'}`} />
                    ))}
                  </div>
                </div>
                {r.title && <h4 className="font-display text-lg mb-1">{r.title}</h4>}
                <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}