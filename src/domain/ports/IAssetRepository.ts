import { Asset } from "../entities/Asset";

export interface IAssetRepository {
  getAssetsByProfile(profileId: string): Promise<Asset[]>;
  getAssetById(id: string): Promise<Asset | null>;
  createAsset(asset: Omit<Asset, "id" | "created_at" | "updated_at">): Promise<Asset>;
  updateAsset(id: string, updates: Partial<Asset>): Promise<Asset>;
  deleteAsset(id: string): Promise<void>;
}
