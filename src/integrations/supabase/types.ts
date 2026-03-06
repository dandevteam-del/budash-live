export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string
          description: string | null
          id: string
          logo_url: string | null
          name: string
          slug: string
          website: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          website?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          website?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          parent_id: string | null
          slug: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_mapping_rules: {
        Row: {
          canonical_category: string
          canonical_subcategory: string | null
          created_at: string
          id: string
          source_type: string | null
          source_value: string
        }
        Insert: {
          canonical_category: string
          canonical_subcategory?: string | null
          created_at?: string
          id?: string
          source_type?: string | null
          source_value: string
        }
        Update: {
          canonical_category?: string
          canonical_subcategory?: string | null
          created_at?: string
          id?: string
          source_type?: string | null
          source_value?: string
        }
        Relationships: []
      }
      deals: {
        Row: {
          active: boolean
          created_at: string
          deal_type: string | null
          description: string | null
          discount_amount: number | null
          discount_percent: number | null
          dispensary_id: string
          end_date: string | null
          featured: boolean
          id: string
          image_url: string | null
          promo_code: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          start_date: string | null
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          deal_type?: string | null
          description?: string | null
          discount_amount?: number | null
          discount_percent?: number | null
          dispensary_id: string
          end_date?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          promo_code?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          start_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          deal_type?: string | null
          description?: string | null
          discount_amount?: number | null
          discount_percent?: number | null
          dispensary_id?: string
          end_date?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          promo_code?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          start_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      dispensaries: {
        Row: {
          address_1: string | null
          address_2: string | null
          canonical_url: string | null
          city: string
          claimed: boolean
          cover_image_url: string | null
          created_at: string
          delivery_available: boolean
          delivery_fee: number | null
          delivery_time: string | null
          description: string | null
          email: string | null
          featured: boolean
          free_delivery_min: number | null
          hero_image_url: string | null
          hours_json: Json | null
          id: string
          latitude: number | null
          legal_name: string | null
          license_number: string | null
          logo_url: string | null
          longitude: number | null
          medical_available: boolean
          name: string
          phone: string | null
          pickup_available: boolean
          postal_code: string | null
          rating: number | null
          recreational_available: boolean
          review_count: number | null
          seo_description: string | null
          seo_title: string | null
          short_description: string | null
          slug: string
          state: string
          status: string
          updated_at: string
          verification_status: string
          website: string | null
        }
        Insert: {
          address_1?: string | null
          address_2?: string | null
          canonical_url?: string | null
          city: string
          claimed?: boolean
          cover_image_url?: string | null
          created_at?: string
          delivery_available?: boolean
          delivery_fee?: number | null
          delivery_time?: string | null
          description?: string | null
          email?: string | null
          featured?: boolean
          free_delivery_min?: number | null
          hero_image_url?: string | null
          hours_json?: Json | null
          id?: string
          latitude?: number | null
          legal_name?: string | null
          license_number?: string | null
          logo_url?: string | null
          longitude?: number | null
          medical_available?: boolean
          name: string
          phone?: string | null
          pickup_available?: boolean
          postal_code?: string | null
          rating?: number | null
          recreational_available?: boolean
          review_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug: string
          state?: string
          status?: string
          updated_at?: string
          verification_status?: string
          website?: string | null
        }
        Update: {
          address_1?: string | null
          address_2?: string | null
          canonical_url?: string | null
          city?: string
          claimed?: boolean
          cover_image_url?: string | null
          created_at?: string
          delivery_available?: boolean
          delivery_fee?: number | null
          delivery_time?: string | null
          description?: string | null
          email?: string | null
          featured?: boolean
          free_delivery_min?: number | null
          hero_image_url?: string | null
          hours_json?: Json | null
          id?: string
          latitude?: number | null
          legal_name?: string | null
          license_number?: string | null
          logo_url?: string | null
          longitude?: number | null
          medical_available?: boolean
          name?: string
          phone?: string | null
          pickup_available?: boolean
          postal_code?: string | null
          rating?: number | null
          recreational_available?: boolean
          review_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string | null
          slug?: string
          state?: string
          status?: string
          updated_at?: string
          verification_status?: string
          website?: string | null
        }
        Relationships: []
      }
      inventory_snapshots: {
        Row: {
          captured_at: string
          dispensary_id: string
          id: string
          in_stock: boolean
          product_id: string
          quantity: number
        }
        Insert: {
          captured_at?: string
          dispensary_id: string
          id?: string
          in_stock?: boolean
          product_id: string
          quantity?: number
        }
        Update: {
          captured_at?: string
          dispensary_id?: string
          id?: string
          in_stock?: boolean
          product_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventory_snapshots_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_snapshots_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          campaign: string | null
          created_at: string
          dispensary_id: string | null
          email: string | null
          id: string
          payload_json: Json | null
          phone: string | null
          source: string | null
          status: string
        }
        Insert: {
          campaign?: string | null
          created_at?: string
          dispensary_id?: string | null
          email?: string | null
          id?: string
          payload_json?: Json | null
          phone?: string | null
          source?: string | null
          status?: string
        }
        Update: {
          campaign?: string | null
          created_at?: string
          dispensary_id?: string | null
          email?: string | null
          id?: string
          payload_json?: Json | null
          phone?: string | null
          source?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_sync_logs: {
        Row: {
          dispensary_id: string
          errors_json: Json | null
          id: string
          records_processed: number | null
          source_type: string | null
          sync_status: string
          synced_at: string
        }
        Insert: {
          dispensary_id: string
          errors_json?: Json | null
          id?: string
          records_processed?: number | null
          source_type?: string | null
          sync_status?: string
          synced_at?: string
        }
        Update: {
          dispensary_id?: string
          errors_json?: Json | null
          id?: string
          records_processed?: number | null
          source_type?: string | null
          sync_status?: string
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_sync_logs_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_accounts: {
        Row: {
          billing_status: string
          created_at: string
          dispensary_id: string
          id: string
          owner_user_id: string
          permissions_json: Json | null
          subscription_plan: string
          updated_at: string
        }
        Insert: {
          billing_status?: string
          created_at?: string
          dispensary_id: string
          id?: string
          owner_user_id: string
          permissions_json?: Json | null
          subscription_plan?: string
          updated_at?: string
        }
        Update: {
          billing_status?: string
          created_at?: string
          dispensary_id?: string
          id?: string
          owner_user_id?: string
          permissions_json?: Json | null
          subscription_plan?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_accounts_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_pipeline: {
        Row: {
          assigned_agent: string | null
          contact_status: string
          created_at: string
          dispensary_id: string | null
          id: string
          market: string | null
          next_action_at: string | null
          notes: string | null
          outreach_status: string
          prospect_name: string
          updated_at: string
        }
        Insert: {
          assigned_agent?: string | null
          contact_status?: string
          created_at?: string
          dispensary_id?: string | null
          id?: string
          market?: string | null
          next_action_at?: string | null
          notes?: string | null
          outreach_status?: string
          prospect_name: string
          updated_at?: string
        }
        Update: {
          assigned_agent?: string | null
          contact_status?: string
          created_at?: string
          dispensary_id?: string | null
          id?: string
          market?: string | null
          next_action_at?: string | null
          notes?: string | null
          outreach_status?: string
          prospect_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_pipeline_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          quantity?: number
          unit_price?: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          created_at: string
          id: string
          order_id: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          dispensary_id: string
          fulfillment_type: string
          id: string
          notes: string | null
          platform_fee: number
          status: string
          subtotal: number
          total: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          dispensary_id: string
          fulfillment_type?: string
          id?: string
          notes?: string | null
          platform_fee?: number
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          dispensary_id?: string
          fulfillment_type?: string
          id?: string
          notes?: string | null
          platform_fee?: number
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_connectors: {
        Row: {
          api_endpoint: string | null
          api_key_encrypted: string | null
          config_json: Json | null
          connector_type: string
          created_at: string
          dispensary_id: string
          id: string
          is_active: boolean
          last_sync_at: string | null
          last_sync_status: string | null
          sync_interval_minutes: number
          updated_at: string
        }
        Insert: {
          api_endpoint?: string | null
          api_key_encrypted?: string | null
          config_json?: Json | null
          connector_type: string
          created_at?: string
          dispensary_id: string
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          last_sync_status?: string | null
          sync_interval_minutes?: number
          updated_at?: string
        }
        Update: {
          api_endpoint?: string | null
          api_key_encrypted?: string | null
          config_json?: Json | null
          connector_type?: string
          created_at?: string
          dispensary_id?: string
          id?: string
          is_active?: boolean
          last_sync_at?: string | null
          last_sync_status?: string | null
          sync_interval_minutes?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_connectors_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      price_snapshots: {
        Row: {
          captured_at: string
          dispensary_id: string
          id: string
          price: number
          product_id: string
          sale_price: number | null
        }
        Insert: {
          captured_at?: string
          dispensary_id: string
          id?: string
          price: number
          product_id: string
          sale_price?: number | null
        }
        Update: {
          captured_at?: string
          dispensary_id?: string
          id?: string
          price?: number
          product_id?: string
          sale_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "price_snapshots_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_snapshots_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_overrides: {
        Row: {
          created_at: string
          field_name: string
          id: string
          overridden_by: string
          override_value: string
          product_id: string
        }
        Insert: {
          created_at?: string
          field_name: string
          id?: string
          overridden_by: string
          override_value: string
          product_id: string
        }
        Update: {
          created_at?: string
          field_name?: string
          id?: string
          overridden_by?: string
          override_value?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_overrides_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          approval_status: string | null
          brand: string | null
          brand_id: string | null
          category: string
          category_id: string | null
          cbd_percentage: number | null
          compare_at_price: number | null
          created_at: string
          description: string | null
          dispensary_id: string | null
          effects_json: Json | null
          external_source_id: string | null
          featured: boolean
          id: string
          image_url: string | null
          in_stock: boolean
          last_synced_at: string | null
          name: string
          normalized_name: string | null
          price: number
          sale_price: number | null
          slug: string | null
          source_type: string | null
          stock_quantity: number
          strain_id: string | null
          strain_type: string | null
          subcategory: string | null
          tags_json: Json | null
          thc_percentage: number | null
          updated_at: string
          weight: string | null
        }
        Insert: {
          approval_status?: string | null
          brand?: string | null
          brand_id?: string | null
          category?: string
          category_id?: string | null
          cbd_percentage?: number | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          dispensary_id?: string | null
          effects_json?: Json | null
          external_source_id?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          in_stock?: boolean
          last_synced_at?: string | null
          name: string
          normalized_name?: string | null
          price: number
          sale_price?: number | null
          slug?: string | null
          source_type?: string | null
          stock_quantity?: number
          strain_id?: string | null
          strain_type?: string | null
          subcategory?: string | null
          tags_json?: Json | null
          thc_percentage?: number | null
          updated_at?: string
          weight?: string | null
        }
        Update: {
          approval_status?: string | null
          brand?: string | null
          brand_id?: string | null
          category?: string
          category_id?: string | null
          cbd_percentage?: number | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          dispensary_id?: string | null
          effects_json?: Json | null
          external_source_id?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          in_stock?: boolean
          last_synced_at?: string | null
          name?: string
          normalized_name?: string | null
          price?: number
          sale_price?: number | null
          slug?: string | null
          source_type?: string | null
          stock_quantity?: number
          strain_id?: string | null
          strain_type?: string | null
          subcategory?: string | null
          tags_json?: Json | null
          thc_percentage?: number | null
          updated_at?: string
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_strain_id_fkey"
            columns: ["strain_id"]
            isOneToOne: false
            referencedRelation: "strains"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string
          dispensary_id: string
          id: string
          moderation_status: string
          product_id: string | null
          rating: number
          review_text: string | null
          title: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          dispensary_id: string
          id?: string
          moderation_status?: string
          product_id?: string | null
          rating: number
          review_text?: string | null
          title?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          dispensary_id?: string
          id?: string
          moderation_status?: string
          product_id?: string | null
          rating?: number
          review_text?: string | null
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_pages: {
        Row: {
          canonical_url: string | null
          city: string | null
          created_at: string
          id: string
          index_status: string
          last_generated_at: string | null
          meta_description: string | null
          page_payload_json: Json | null
          page_type: string
          schema_json: Json | null
          slug: string
          state: string | null
          target_keyword: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          canonical_url?: string | null
          city?: string | null
          created_at?: string
          id?: string
          index_status?: string
          last_generated_at?: string | null
          meta_description?: string | null
          page_payload_json?: Json | null
          page_type: string
          schema_json?: Json | null
          slug: string
          state?: string | null
          target_keyword?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          canonical_url?: string | null
          city?: string | null
          created_at?: string
          id?: string
          index_status?: string
          last_generated_at?: string | null
          meta_description?: string | null
          page_payload_json?: Json | null
          page_type?: string
          schema_json?: Json | null
          slug?: string
          state?: string | null
          target_keyword?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      staffing_requests: {
        Row: {
          budget_per_shift: number | null
          created_at: string
          dispensary_id: string
          id: string
          notes: string | null
          shift_date: string
          shifts_needed: number
          status: string
          updated_at: string
          worker_type: string
        }
        Insert: {
          budget_per_shift?: number | null
          created_at?: string
          dispensary_id: string
          id?: string
          notes?: string | null
          shift_date: string
          shifts_needed?: number
          status?: string
          updated_at?: string
          worker_type: string
        }
        Update: {
          budget_per_shift?: number | null
          created_at?: string
          dispensary_id?: string
          id?: string
          notes?: string | null
          shift_date?: string
          shifts_needed?: number
          status?: string
          updated_at?: string
          worker_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "staffing_requests_dispensary_id_fkey"
            columns: ["dispensary_id"]
            isOneToOne: false
            referencedRelation: "dispensaries"
            referencedColumns: ["id"]
          },
        ]
      }
      strains: {
        Row: {
          aliases_json: Json | null
          cbd_avg: number | null
          created_at: string
          description: string | null
          effects_json: Json | null
          flavors_json: Json | null
          id: string
          lineage_json: Json | null
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          thc_avg: number | null
          type: string | null
        }
        Insert: {
          aliases_json?: Json | null
          cbd_avg?: number | null
          created_at?: string
          description?: string | null
          effects_json?: Json | null
          flavors_json?: Json | null
          id?: string
          lineage_json?: Json | null
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          thc_avg?: number | null
          type?: string | null
        }
        Update: {
          aliases_json?: Json | null
          cbd_avg?: number | null
          created_at?: string
          description?: string | null
          effects_json?: Json | null
          flavors_json?: Json | null
          id?: string
          lineage_json?: Json | null
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          thc_avg?: number | null
          type?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          id: string
          merchant_account_id: string
          period_end: string | null
          period_start: string | null
          plan: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          merchant_account_id: string
          period_end?: string | null
          period_start?: string | null
          plan?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          merchant_account_id?: string
          period_end?: string | null
          period_start?: string | null
          plan?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_merchant_account_id_fkey"
            columns: ["merchant_account_id"]
            isOneToOne: false
            referencedRelation: "merchant_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workers: {
        Row: {
          availability_json: Json | null
          bio: string | null
          certifications: string[] | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          status: string
          updated_at: string
          user_id: string | null
          worker_types: string[] | null
        }
        Insert: {
          availability_json?: Json | null
          bio?: string | null
          certifications?: string[] | null
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
          worker_types?: string[] | null
        }
        Update: {
          availability_json?: Json | null
          bio?: string | null
          certifications?: string[] | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
          worker_types?: string[] | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "merchant" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "merchant", "user"],
    },
  },
} as const
