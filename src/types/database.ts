export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      bijou_motifs: {
        Row: {
          bijou_id: string;
          est_central: boolean;
          id: string;
          motif_id: string;
          position: number;
          reglages_3d: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          bijou_id: string;
          est_central?: boolean;
          id?: string;
          motif_id: string;
          position: number;
          reglages_3d?: NonNullable<Json>;
        };
        Update: {
          bijou_id?: string;
          est_central?: boolean;
          id?: string;
          motif_id?: string;
          position?: number;
          reglages_3d?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "bijou_motifs_bijou_id_fkey";
            columns: ["bijou_id"];
            isOneToOne: false;
            referencedRelation: "bijoux";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bijou_motifs_motif_id_fkey";
            columns: ["motif_id"];
            isOneToOne: false;
            referencedRelation: "motifs";
            referencedColumns: ["id"];
          },
        ];
      };
      bijoux: {
        Row: {
          accroche: string | null;
          acompte_pct: number | null;
          cree_le: string;
          description: string | null;
          disponibilite: Database["public"]["Enums"]["disponibilite"];
          exemplaires: number | null;
          expedition_prevue: string | null;
          id: string;
          mis_a_jour_le: string;
          nom: string;
          ordre: number;
          plafond_precommandes: number | null;
          prix_xof: number | null;
          slug: string;
          statut: Database["public"]["Enums"]["statut_publication"];
          type: Database["public"]["Enums"]["type_bijou"];
        };
        ComputedFields: never;
        Insert: {
          accroche?: string | null;
          acompte_pct?: number | null;
          cree_le?: string;
          description?: string | null;
          disponibilite?: Database["public"]["Enums"]["disponibilite"];
          exemplaires?: number | null;
          expedition_prevue?: string | null;
          id?: string;
          mis_a_jour_le?: string;
          nom: string;
          ordre?: number;
          plafond_precommandes?: number | null;
          prix_xof?: number | null;
          slug: string;
          statut?: Database["public"]["Enums"]["statut_publication"];
          type: Database["public"]["Enums"]["type_bijou"];
        };
        Update: {
          accroche?: string | null;
          acompte_pct?: number | null;
          cree_le?: string;
          description?: string | null;
          disponibilite?: Database["public"]["Enums"]["disponibilite"];
          exemplaires?: number | null;
          expedition_prevue?: string | null;
          id?: string;
          mis_a_jour_le?: string;
          nom?: string;
          ordre?: number;
          plafond_precommandes?: number | null;
          prix_xof?: number | null;
          slug?: string;
          statut?: Database["public"]["Enums"]["statut_publication"];
          type?: Database["public"]["Enums"]["type_bijou"];
        };
        Relationships: [];
      };
      equipe: {
        Row: {
          cree_le: string;
          email: string;
          mis_a_jour_le: string;
          nom: string | null;
          role: Database["public"]["Enums"]["role_equipe"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          cree_le?: string;
          email: string;
          mis_a_jour_le?: string;
          nom?: string | null;
          role: Database["public"]["Enums"]["role_equipe"];
          user_id: string;
        };
        Update: {
          cree_le?: string;
          email?: string;
          mis_a_jour_le?: string;
          nom?: string | null;
          role?: Database["public"]["Enums"]["role_equipe"];
          user_id?: string;
        };
        Relationships: [];
      };
      medias: {
        Row: {
          bijou_id: string | null;
          chemin: string;
          cree_le: string;
          hauteur: number | null;
          id: string;
          largeur: number | null;
          motif_id: string | null;
          ordre: number;
          texte_alt: string;
          type: Database["public"]["Enums"]["type_media"];
        };
        ComputedFields: never;
        Insert: {
          bijou_id?: string | null;
          chemin: string;
          cree_le?: string;
          hauteur?: number | null;
          id?: string;
          largeur?: number | null;
          motif_id?: string | null;
          ordre?: number;
          texte_alt?: string;
          type: Database["public"]["Enums"]["type_media"];
        };
        Update: {
          bijou_id?: string | null;
          chemin?: string;
          cree_le?: string;
          hauteur?: number | null;
          id?: string;
          largeur?: number | null;
          motif_id?: string | null;
          ordre?: number;
          texte_alt?: string;
          type?: Database["public"]["Enums"]["type_media"];
        };
        Relationships: [
          {
            foreignKeyName: "medias_bijou_id_fkey";
            columns: ["bijou_id"];
            isOneToOne: false;
            referencedRelation: "bijoux";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "medias_motif_id_fkey";
            columns: ["motif_id"];
            isOneToOne: false;
            referencedRelation: "motifs";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          bijou_id: string | null;
          cree_le: string;
          email: string | null;
          id: string;
          message: string;
          nom: string;
          sujet: Database["public"]["Enums"]["sujet_message"];
          telephone: string | null;
          traite: boolean;
          traite_le: string | null;
        };
        ComputedFields: never;
        Insert: {
          bijou_id?: string | null;
          cree_le?: string;
          email?: string | null;
          id?: string;
          message: string;
          nom: string;
          sujet: Database["public"]["Enums"]["sujet_message"];
          telephone?: string | null;
          traite?: boolean;
          traite_le?: string | null;
        };
        Update: {
          bijou_id?: string | null;
          cree_le?: string;
          email?: string | null;
          id?: string;
          message?: string;
          nom?: string;
          sujet?: Database["public"]["Enums"]["sujet_message"];
          telephone?: string | null;
          traite?: boolean;
          traite_le?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "messages_bijou_id_fkey";
            columns: ["bijou_id"];
            isOneToOne: false;
            referencedRelation: "bijoux";
            referencedColumns: ["id"];
          },
        ];
      };
      motifs: {
        Row: {
          accroche: string | null;
          couleur: string | null;
          cree_le: string;
          histoire: string | null;
          id: string;
          materiaux: string | null;
          mis_a_jour_le: string;
          nom: string;
          slug: string;
          statut: Database["public"]["Enums"]["statut_publication"];
        };
        ComputedFields: never;
        Insert: {
          accroche?: string | null;
          couleur?: string | null;
          cree_le?: string;
          histoire?: string | null;
          id?: string;
          materiaux?: string | null;
          mis_a_jour_le?: string;
          nom: string;
          slug: string;
          statut?: Database["public"]["Enums"]["statut_publication"];
        };
        Update: {
          accroche?: string | null;
          couleur?: string | null;
          cree_le?: string;
          histoire?: string | null;
          id?: string;
          materiaux?: string | null;
          mis_a_jour_le?: string;
          nom?: string;
          slug?: string;
          statut?: Database["public"]["Enums"]["statut_publication"];
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      ajouter_motif_place: { Args: { p_bijou: string; p_motif: string }; Returns: string };
      definir_motif_central: { Args: { p_central: boolean; p_id: string }; Returns: undefined };
      deplacer_motif_place: { Args: { p_id: string; p_sens: number }; Returns: undefined };
      peut_editer_catalogue: { Args: Record<PropertyKey, never>; Returns: boolean };
      retirer_motif_place: { Args: { p_id: string }; Returns: undefined };
      role_actuel: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["role_equipe"];
      };
    };
    Enums: {
      disponibilite: "en_stock" | "precommande" | "epuise";
      role_equipe: "proprietaire" | "redacteur" | "vendeur";
      statut_publication: "brouillon" | "bientot" | "publie" | "archive";
      sujet_message: "bijou" | "precommande" | "collaboration" | "autre";
      type_bijou: "collier" | "bracelet" | "chaine_cheville";
      type_media: "photo" | "photo_360" | "macro" | "video" | "modele_3d";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      disponibilite: ["en_stock", "precommande", "epuise"],
      role_equipe: ["proprietaire", "redacteur", "vendeur"],
      statut_publication: ["brouillon", "bientot", "publie", "archive"],
      sujet_message: ["bijou", "precommande", "collaboration", "autre"],
      type_bijou: ["collier", "bracelet", "chaine_cheville"],
      type_media: ["photo", "photo_360", "macro", "video", "modele_3d"],
    },
  },
} as const;
