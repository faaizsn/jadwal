/**
 * Tipe database untuk Supabase client.
 * Harus selaras dengan supabase/migrations/20261207000000_init_stekom_event_schedule.sql
 */
export type EventRole = "super_admin" | "user";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: EventRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: EventRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          role?: EventRole;
          created_at?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          title: string;
          description: string;
          speaker: string;
          location: string;
          category: string;
          starts_at: string;
          ends_at: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          speaker?: string;
          location: string;
          category?: string;
          starts_at: string;
          ends_at: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          speaker?: string;
          location?: string;
          category?: string;
          starts_at?: string;
          ends_at?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_super_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type EventRow = Database["public"]["Tables"]["events"]["Row"];
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
