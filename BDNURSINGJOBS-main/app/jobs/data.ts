export type Job = {
  id: number;
  title: string;
  org: string;
  district: string | null;
  type: string;
  salary: string | null;
  deadline: string | null;
  description: string | null;
  apply_url: string | null;
  logo_url?: string | null;
  vacancies?: string | null;
  qualification?: string | null;
  how_to_apply?: string | null;
  created_at?: string | null;
};
