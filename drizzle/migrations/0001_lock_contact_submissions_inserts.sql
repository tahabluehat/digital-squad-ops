DROP POLICY IF EXISTS "Allow anonymous contact form inserts" ON public.contact_submissions;
DROP POLICY IF EXISTS "Allow authenticated contact form inserts" ON public.contact_submissions;
REVOKE INSERT ON public.contact_submissions FROM anon, authenticated;
COMMENT ON TABLE public.contact_submissions IS 'DEPRECATED: the contact form now sends email only and no longer stores submissions. Closed to all public access.';