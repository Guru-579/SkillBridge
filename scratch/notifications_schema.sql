-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Allow users to see their own notifications
CREATE POLICY "Users can view their own notifications" 
ON public.notifications FOR SELECT 
USING (auth.uid()::text = user_id OR user_id = 'public');

-- Allow inserts (for demo purposes we'll keep it open or restricted to authenticated)
CREATE POLICY "Enable insert for authenticated users only" 
ON public.notifications FOR INSERT 
WITH CHECK (TRUE);

-- Allow users to update their own notifications (marking as read)
CREATE POLICY "Users can update their own notifications" 
ON public.notifications FOR UPDATE 
USING (auth.uid()::text = user_id);

-- Enable realtime for notifications
ALTER TABLE public.notifications REPLICA IDENTITY FULL;
-- Note: You might need to add notifications to the supabase_realtime publication
-- e.g. ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
