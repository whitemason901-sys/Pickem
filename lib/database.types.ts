
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "audit_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"after": Json | null,"before": Json | null,"created_at": string,"entity": string,"entity_id": string | null,"id": number,"league_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"after"?: Json | null,"before"?: Json | null,"created_at"?: string,"entity": string,"entity_id"?: string | null,"id"?: never,"league_id": string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"after"?: Json | null,"before"?: Json | null,"created_at"?: string,"entity"?: string,"entity_id"?: string | null,"id"?: never,"league_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_log_league_id_fkey"
      columns: ["league_id"]
isOneToOne: false
      referencedRelation: "leagues"
      referencedColumns: ["id"]
    }
                  ]
                },"games": {
                  Row: {
                    "away_score": number | null,"away_team": string,"created_at": string,"external_id": string | null,"featured": boolean,"home_score": number | null,"home_team": string,"id": string,"kickoff_at": string,"source": Database["public"]['Enums']["data_source"],"status": Database["public"]['Enums']["game_status"],"week_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "away_score"?: number | null,"away_team": string,"created_at"?: string,"external_id"?: string | null,"featured"?: boolean,"home_score"?: number | null,"home_team": string,"id"?: string,"kickoff_at": string,"source"?: Database["public"]['Enums']["data_source"],"status"?: Database["public"]['Enums']["game_status"],"week_id": string
                  }
                  Update: {
                    "away_score"?: number | null,"away_team"?: string,"created_at"?: string,"external_id"?: string | null,"featured"?: boolean,"home_score"?: number | null,"home_team"?: string,"id"?: string,"kickoff_at"?: string,"source"?: Database["public"]['Enums']["data_source"],"status"?: Database["public"]['Enums']["game_status"],"week_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "games_week_id_fkey"
      columns: ["week_id"]
isOneToOne: false
      referencedRelation: "weeks"
      referencedColumns: ["id"]
    }
                  ]
                },"league_members": {
                  Row: {
                    "joined_at": string,"league_id": string,"role": Database["public"]['Enums']["member_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "joined_at"?: string,"league_id": string,"role"?: Database["public"]['Enums']["member_role"],"user_id": string
                  }
                  Update: {
                    "joined_at"?: string,"league_id"?: string,"role"?: Database["public"]['Enums']["member_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "league_members_league_id_fkey"
      columns: ["league_id"]
isOneToOne: false
      referencedRelation: "leagues"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "league_members_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"leagues": {
                  Row: {
                    "created_at": string,"created_by": string,"id": string,"invite_code": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by": string,"id"?: string,"invite_code"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string,"id"?: string,"invite_code"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "leagues_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"lines": {
                  Row: {
                    "actual_value": number | null,"created_at": string,"external_key": string | null,"game_id": string,"grade_source": Database["public"]['Enums']["grade_source"] | null,"graded_at": string | null,"graded_by": string | null,"id": string,"market_key": string,"number": number,"player_name": string | null,"replaces_line_id": string | null,"result": Database["public"]['Enums']["line_result"] | null,"side": Database["public"]['Enums']["line_side"],"source": Database["public"]['Enums']["data_source"],"stat_key": string | null,"stat_label": string | null,"status": Database["public"]['Enums']["line_status"],"type": Database["public"]['Enums']["line_type"],"void_reason": string | null,"voided_at": string | null,"week_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actual_value"?: number | null,"created_at"?: string,"external_key"?: string | null,"game_id": string,"grade_source"?: Database["public"]['Enums']["grade_source"] | null,"graded_at"?: string | null,"graded_by"?: string | null,"id"?: string,"market_key": string,"number": number,"player_name"?: string | null,"replaces_line_id"?: string | null,"result"?: Database["public"]['Enums']["line_result"] | null,"side": Database["public"]['Enums']["line_side"],"source"?: Database["public"]['Enums']["data_source"],"stat_key"?: string | null,"stat_label"?: string | null,"status"?: Database["public"]['Enums']["line_status"],"type": Database["public"]['Enums']["line_type"],"void_reason"?: string | null,"voided_at"?: string | null,"week_id": string
                  }
                  Update: {
                    "actual_value"?: number | null,"created_at"?: string,"external_key"?: string | null,"game_id"?: string,"grade_source"?: Database["public"]['Enums']["grade_source"] | null,"graded_at"?: string | null,"graded_by"?: string | null,"id"?: string,"market_key"?: string,"number"?: number,"player_name"?: string | null,"replaces_line_id"?: string | null,"result"?: Database["public"]['Enums']["line_result"] | null,"side"?: Database["public"]['Enums']["line_side"],"source"?: Database["public"]['Enums']["data_source"],"stat_key"?: string | null,"stat_label"?: string | null,"status"?: Database["public"]['Enums']["line_status"],"type"?: Database["public"]['Enums']["line_type"],"void_reason"?: string | null,"voided_at"?: string | null,"week_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lines_game_id_fkey"
      columns: ["game_id"]
isOneToOne: false
      referencedRelation: "games"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lines_graded_by_fkey"
      columns: ["graded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lines_replaces_line_id_fkey"
      columns: ["replaces_line_id"]
isOneToOne: false
      referencedRelation: "lines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lines_week_id_fkey"
      columns: ["week_id"]
isOneToOne: false
      referencedRelation: "weeks"
      referencedColumns: ["id"]
    }
                  ]
                },"locks": {
                  Row: {
                    "created_at": string,"game_id": string,"line_id": string,"updated_at": string,"user_id": string,"week_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"game_id": string,"line_id": string,"updated_at"?: string,"user_id"?: string,"week_id": string
                  }
                  Update: {
                    "created_at"?: string,"game_id"?: string,"line_id"?: string,"updated_at"?: string,"user_id"?: string,"week_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "locks_game_id_fkey"
      columns: ["game_id"]
isOneToOne: false
      referencedRelation: "games"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "locks_line_id_fkey"
      columns: ["line_id"]
isOneToOne: false
      referencedRelation: "lines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "locks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "locks_week_id_fkey"
      columns: ["week_id"]
isOneToOne: false
      referencedRelation: "weeks"
      referencedColumns: ["id"]
    }
                  ]
                },"picks": {
                  Row: {
                    "created_at": string,"game_id": string,"id": string,"line_id": string,"market_key": string,"updated_at": string,"user_id": string,"week_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"game_id": string,"id"?: string,"line_id": string,"market_key": string,"updated_at"?: string,"user_id"?: string,"week_id": string
                  }
                  Update: {
                    "created_at"?: string,"game_id"?: string,"id"?: string,"line_id"?: string,"market_key"?: string,"updated_at"?: string,"user_id"?: string,"week_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "picks_game_id_fkey"
      columns: ["game_id"]
isOneToOne: false
      referencedRelation: "games"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "picks_line_id_fkey"
      columns: ["line_id"]
isOneToOne: false
      referencedRelation: "lines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "picks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "picks_week_id_fkey"
      columns: ["week_id"]
isOneToOne: false
      referencedRelation: "weeks"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"display_name": string,"id": string,"notify_mentions": boolean,"notify_reminders": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"id": string,"notify_mentions"?: boolean,"notify_reminders"?: boolean
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"id"?: string,"notify_mentions"?: boolean,"notify_reminders"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"push_subscriptions": {
                  Row: {
                    "auth": string,"created_at": string,"endpoint": string,"id": string,"p256dh": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth": string,"created_at"?: string,"endpoint": string,"id"?: string,"p256dh": string,"user_id": string
                  }
                  Update: {
                    "auth"?: string,"created_at"?: string,"endpoint"?: string,"id"?: string,"p256dh"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscriptions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reminder_log": {
                  Row: {
                    "kind": string,"sent_at": string,"slot": string,"user_id": string,"week_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "kind": string,"sent_at"?: string,"slot": string,"user_id": string,"week_id": string
                  }
                  Update: {
                    "kind"?: string,"sent_at"?: string,"slot"?: string,"user_id"?: string,"week_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reminder_log_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reminder_log_week_id_fkey"
      columns: ["week_id"]
isOneToOne: false
      referencedRelation: "weeks"
      referencedColumns: ["id"]
    }
                  ]
                },"tiebreaker_guesses": {
                  Row: {
                    "game_id": string,"guessed_total": number,"updated_at": string,"user_id": string,"week_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "game_id": string,"guessed_total": number,"updated_at"?: string,"user_id"?: string,"week_id": string
                  }
                  Update: {
                    "game_id"?: string,"guessed_total"?: number,"updated_at"?: string,"user_id"?: string,"week_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tiebreaker_guesses_game_id_fkey"
      columns: ["game_id"]
isOneToOne: false
      referencedRelation: "games"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tiebreaker_guesses_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tiebreaker_guesses_week_id_fkey"
      columns: ["week_id"]
isOneToOne: false
      referencedRelation: "weeks"
      referencedColumns: ["id"]
    }
                  ]
                },"weeks": {
                  Row: {
                    "created_at": string,"id": string,"league_id": string,"published_at": string | null,"season": number,"status": Database["public"]['Enums']["week_status"],"tiebreaker_game_id": string | null,"week_number": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"league_id": string,"published_at"?: string | null,"season": number,"status"?: Database["public"]['Enums']["week_status"],"tiebreaker_game_id"?: string | null,"week_number": number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"league_id"?: string,"published_at"?: string | null,"season"?: number,"status"?: Database["public"]['Enums']["week_status"],"tiebreaker_game_id"?: string | null,"week_number"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "weeks_league_id_fkey"
      columns: ["league_id"]
isOneToOne: false
      referencedRelation: "leagues"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "weeks_tiebreaker_fk"
      columns: ["tiebreaker_game_id"]
isOneToOne: false
      referencedRelation: "games"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_market":
{ Args: { "p_game": string,"p_number": number,"p_player"?: string,"p_replaces"?: string,"p_stat_key"?: string,"p_stat_label"?: string,"p_type": Database["public"]['Enums']["line_type"] }; Returns: {
              "actual_value": number | null,
"created_at": string,
"external_key": string | null,
"game_id": string,
"grade_source": Database["public"]['Enums']["grade_source"] | null,
"graded_at": string | null,
"graded_by": string | null,
"id": string,
"market_key": string,
"number": number,
"player_name": string | null,
"replaces_line_id": string | null,
"result": Database["public"]['Enums']["line_result"] | null,
"side": Database["public"]['Enums']["line_side"],
"source": Database["public"]['Enums']["data_source"],
"stat_key": string | null,
"stat_label": string | null,
"status": Database["public"]['Enums']["line_status"],
"type": Database["public"]['Enums']["line_type"],
"void_reason": string | null,
"voided_at": string | null,
"week_id": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "lines"
        isOneToOne: false
        isSetofReturn: true
      } },
"apply_grades":
{ Args: { "p_away"?: number,"p_game": string,"p_grades"?: Json,"p_home"?: number }; Returns: number
                           },
"audit":
{ Args: { "p_action": string,"p_after": Json,"p_before": Json,"p_entity": string,"p_id": string,"p_league": string }; Returns: undefined
                           },
"can_admin_week":
{ Args: { "p_week": string }; Returns: boolean
                           },
"can_view_week":
{ Args: { "p_week": string }; Returns: boolean
                           },
"create_league":
{ Args: { "p_name": string }; Returns: string
                           },
"cron_apply_grades":
{ Args: { "p_away": number,"p_game": string,"p_grades"?: Json,"p_home": number,"p_secret": string }; Returns: number
                           },
"cron_drop_push_subscription":
{ Args: { "p_endpoint": string,"p_secret": string }; Returns: undefined
                           },
"cron_due_reminders":
{ Args: { "p_secret": string }; Returns: Json
                           },
"cron_games_to_grade":
{ Args: { "p_secret": string }; Returns: Json
                           },
"delete_league":
{ Args: { "p_confirm_name": string,"p_league": string }; Returns: undefined
                           },
"finalize_week":
{ Args: { "p_week": string }; Returns: undefined
                           },
"game_started":
{ Args: { "p_game": string }; Returns: boolean
                           },
"is_commissioner":
{ Args: { "p_league": string }; Returns: boolean
                           },
"is_member":
{ Args: { "p_league": string }; Returns: boolean
                           },
"join_league":
{ Args: { "p_code": string }; Returns: string
                           },
"new_invite_code":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"preview_invite":
{ Args: { "p_code": string }; Returns: {
              "league_id": string,"member_count": number,"name": string
            }[]
                           },
"publish_week":
{ Args: { "p_week": string }; Returns: undefined
                           },
"replace_market":
{ Args: { "p_line": string,"p_number": number }; Returns: {
              "actual_value": number | null,
"created_at": string,
"external_key": string | null,
"game_id": string,
"grade_source": Database["public"]['Enums']["grade_source"] | null,
"graded_at": string | null,
"graded_by": string | null,
"id": string,
"market_key": string,
"number": number,
"player_name": string | null,
"replaces_line_id": string | null,
"result": Database["public"]['Enums']["line_result"] | null,
"side": Database["public"]['Enums']["line_side"],
"source": Database["public"]['Enums']["data_source"],
"stat_key": string | null,
"stat_label": string | null,
"status": Database["public"]['Enums']["line_status"],
"type": Database["public"]['Enums']["line_type"],
"void_reason": string | null,
"voided_at": string | null,
"week_id": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "lines"
        isOneToOne: false
        isSetofReturn: true
      } },
"rotate_invite_code":
{ Args: { "p_league": string }; Returns: string
                           },
"save_picks":
{ Args: { "p_line_ids": (string)[],"p_lock"?: string,"p_tiebreaker"?: number,"p_week": string }; Returns: undefined
                           },
"save_push_subscription":
{ Args: { "p_auth": string,"p_endpoint": string,"p_p256dh": string }; Returns: undefined
                           },
"shares_league":
{ Args: { "p_user": string }; Returns: boolean
                           },
"void_market":
{ Args: { "p_line": string,"p_reason": string }; Returns: number
                           },
"week_league":
{ Args: { "p_week": string }; Returns: string
                           },
"who_hasnt_picked":
{ Args: { "p_week": string }; Returns: Json
                           }
          }
          Enums: {
            "data_source": "api"|"manual","game_status": "scheduled"|"in_progress"|"final"|"postponed"|"canceled","grade_source": "api"|"manual"|"override","line_result": "win"|"loss"|"push","line_side": "home"|"away"|"over"|"under","line_status": "open"|"graded"|"void"|"needs_review","line_type": "spread"|"total"|"player_prop","member_role": "commissioner"|"player","week_status": "draft"|"published"|"final"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "data_source": ["api", "manual"],"game_status": ["scheduled", "in_progress", "final", "postponed", "canceled"],"grade_source": ["api", "manual", "override"],"line_result": ["win", "loss", "push"],"line_side": ["home", "away", "over", "under"],"line_status": ["open", "graded", "void", "needs_review"],"line_type": ["spread", "total", "player_prop"],"member_role": ["commissioner", "player"],"week_status": ["draft", "published", "final"]
          }
        }
} as const
