export interface Asset {
  id: string;
  profile_id: string;
  startup_id: string | null;
  tool: string;
  title: string;
  context: string;
  output: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}
