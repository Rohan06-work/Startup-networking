import { createClient, createAdminClient } from "@/lib/supabase/server";
import { IAssetRepository } from "../../domain/ports/IAssetRepository";
import { Asset } from "../../domain/entities/Asset";

export class SupabaseAssetRepository implements IAssetRepository {
  private isTableMissingError(error: any): boolean {
    if (!error) return false;
    const message = error.message || "";
    const code = error.code || "";
    return code === "42P01" || message.includes("does not exist") || message.includes("not found");
  }

  async getAssetsByProfile(profileId: string): Promise<Asset[]> {
    const supabase = await createClient();
    try {
      const { data, error } = await (supabase as any)
        .from("founder_assets")
        .select("*")
        .eq("profile_id", profileId)
        .order("created_at", { ascending: false });

      if (error) {
        if (this.isTableMissingError(error)) {
          return this.getAssetsByProfileFallback(profileId);
        }
        throw new Error(error.message);
      }

      return (data || []) as Asset[];
    } catch (err: any) {
      if (err.message && (err.message.includes("does not exist") || err.message.includes("not found"))) {
        return this.getAssetsByProfileFallback(profileId);
      }
      throw err;
    }
  }

  private async getAssetsByProfileFallback(profileId: string): Promise<Asset[]> {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("growth_events")
      .select("*")
      .eq("profile_id", profileId)
      .eq("event_type", "ai_generated_asset")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return (data || []).map((row: any) => ({
      id: row.id,
      profile_id: row.profile_id,
      startup_id: row.entity_id || null,
      tool: row.metadata?.tool || "",
      title: row.metadata?.title || "Untitled AI Asset",
      context: row.metadata?.context || "",
      output: row.metadata?.output || "",
      is_public: !!row.metadata?.is_public,
      created_at: row.created_at,
      updated_at: row.created_at,
    }));
  }

  async getAssetById(id: string): Promise<Asset | null> {
    const supabase = await createClient();
    try {
      const { data, error } = await (supabase as any)
        .from("founder_assets")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        if (this.isTableMissingError(error)) {
          return this.getAssetByIdFallback(id);
        }
        throw new Error(error.message);
      }

      return data as Asset | null;
    } catch (err: any) {
      if (err.message && (err.message.includes("does not exist") || err.message.includes("not found"))) {
        return this.getAssetByIdFallback(id);
      }
      throw err;
    }
  }

  private async getAssetByIdFallback(id: string): Promise<Asset | null> {
    const supabase = await createClient();
    const { data, error } = await (supabase as any)
      .from("growth_events")
      .select("*")
      .eq("id", id)
      .eq("event_type", "ai_generated_asset")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;

    return {
      id: data.id,
      profile_id: data.profile_id,
      startup_id: data.entity_id || null,
      tool: data.metadata?.tool || "",
      title: data.metadata?.title || "Untitled AI Asset",
      context: data.metadata?.context || "",
      output: data.metadata?.output || "",
      is_public: !!data.metadata?.is_public,
      created_at: data.created_at,
      updated_at: data.created_at,
    };
  }

  async createAsset(asset: Omit<Asset, "id" | "created_at" | "updated_at">): Promise<Asset> {
    const supabase = await createClient();
    try {
      const { data, error } = await (supabase as any)
        .from("founder_assets")
        .insert({
          profile_id: asset.profile_id,
          startup_id: asset.startup_id,
          tool: asset.tool,
          title: asset.title,
          context: asset.context,
          output: asset.output,
          is_public: asset.is_public,
        })
        .select()
        .single();

      if (error) {
        if (this.isTableMissingError(error)) {
          return this.createAssetFallback(asset);
        }
        throw new Error(error.message);
      }

      return data as Asset;
    } catch (err: any) {
      if (err.message && (err.message.includes("does not exist") || err.message.includes("not found"))) {
        return this.createAssetFallback(asset);
      }
      throw err;
    }
  }

  private async createAssetFallback(asset: Omit<Asset, "id" | "created_at" | "updated_at">): Promise<Asset> {
    const adminClient = await createAdminClient();
    const { data, error } = await (adminClient as any)
      .from("growth_events")
      .insert({
        profile_id: asset.profile_id,
        event_type: "ai_generated_asset",
        entity_type: asset.startup_id ? "startup" : null,
        entity_id: asset.startup_id || null,
        metadata: {
          tool: asset.tool,
          title: asset.title,
          context: asset.context,
          output: asset.output,
          is_public: asset.is_public,
        },
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      profile_id: data.profile_id,
      startup_id: data.entity_id || null,
      tool: data.metadata?.tool || "",
      title: data.metadata?.title || "Untitled AI Asset",
      context: data.metadata?.context || "",
      output: data.metadata?.output || "",
      is_public: !!data.metadata?.is_public,
      created_at: data.created_at,
      updated_at: data.created_at,
    };
  }

  async updateAsset(id: string, updates: Partial<Asset>): Promise<Asset> {
    const adminClient = await createAdminClient();
    try {
      const { data, error } = await (adminClient as any)
        .from("founder_assets")
        .update({
          ...(updates.title !== undefined && { title: updates.title }),
          ...(updates.output !== undefined && { output: updates.output }),
          ...(updates.is_public !== undefined && { is_public: updates.is_public }),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (error) {
        if (this.isTableMissingError(error)) {
          return this.updateAssetFallback(id, updates);
        }
        throw new Error(error.message);
      }

      return data as Asset;
    } catch (err: any) {
      if (err.message && (err.message.includes("does not exist") || err.message.includes("not found"))) {
        return this.updateAssetFallback(id, updates);
      }
      throw err;
    }
  }

  private async updateAssetFallback(id: string, updates: Partial<Asset>): Promise<Asset> {
    const adminClient = await createAdminClient();

    // 1. Fetch current growth event row
    const { data: existing, error: fetchErr } = await (adminClient as any)
      .from("growth_events")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !existing) throw new Error(fetchErr?.message || "Asset not found");

    // 2. Merge metadata
    const mergedMetadata = {
      ...(existing.metadata || {}),
      ...(updates.title !== undefined && { title: updates.title }),
      ...(updates.output !== undefined && { output: updates.output }),
      ...(updates.is_public !== undefined && { is_public: updates.is_public }),
    };

    // 3. Update the growth event row
    const { data: updated, error: updateErr } = await (adminClient as any)
      .from("growth_events")
      .update({
        metadata: mergedMetadata,
      })
      .eq("id", id)
      .select()
      .single();

    if (updateErr) throw new Error(updateErr.message);

    return {
      id: updated.id,
      profile_id: updated.profile_id,
      startup_id: updated.entity_id || null,
      tool: updated.metadata?.tool || "",
      title: updated.metadata?.title || "Untitled AI Asset",
      context: updated.metadata?.context || "",
      output: updated.metadata?.output || "",
      is_public: !!updated.metadata?.is_public,
      created_at: updated.created_at,
      updated_at: updated.created_at,
    };
  }

  async deleteAsset(id: string): Promise<void> {
    const adminClient = await createAdminClient();
    try {
      const { error } = await (adminClient as any)
        .from("founder_assets")
        .delete()
        .eq("id", id);

      if (error) {
        if (this.isTableMissingError(error)) {
          return this.deleteAssetFallback(id);
        }
        throw new Error(error.message);
      }
    } catch (err: any) {
      if (err.message && (err.message.includes("does not exist") || err.message.includes("not found"))) {
        return this.deleteAssetFallback(id);
      }
      throw err;
    }
  }

  private async deleteAssetFallback(id: string): Promise<void> {
    const adminClient = await createAdminClient();
    const { error } = await (adminClient as any)
      .from("growth_events")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  }
}
