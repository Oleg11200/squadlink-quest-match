DROP POLICY IF EXISTS "Players list their own avatar files" ON storage.objects;
CREATE POLICY "Signed-in players view avatars" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'avatars');