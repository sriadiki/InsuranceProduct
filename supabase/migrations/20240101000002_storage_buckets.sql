-- Create storage bucket for E&O certificates and other documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false);

-- Storage policies for documents bucket
CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'documents' 
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can view their own documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'documents' 
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Super admins can view all documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'documents' 
    AND (SELECT role FROM users WHERE id = auth.uid()) = 'super_admin'
  );

CREATE POLICY "Broker admins can view documents in their brokerage"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'documents' 
    AND (SELECT role FROM users WHERE id = auth.uid()) = 'broker_admin'
  );

CREATE POLICY "Users can delete their own documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Admins can delete documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'documents' 
    AND (SELECT role FROM users WHERE id = auth.uid()) IN ('super_admin', 'broker_admin')
  );
