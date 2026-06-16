import { SynergyService } from "../domain/services/SynergyService";
import { MomentumService } from "../domain/services/MomentumService";
import { PlatformIntelligenceService } from "../domain/services/PlatformIntelligenceService";
import { NetworkGraphService } from "../domain/services/NetworkGraphService";
import { GeminiAdapter } from "../infra/adapters/GeminiAdapter";
import { OpenAIAdapter } from "../infra/adapters/OpenAIAdapter";
import { SupabaseStartupRepository } from "../infra/db/SupabaseStartupRepository";
import { SupabaseJobRepository } from "../infra/db/SupabaseJobRepository";
import { SupabaseProfileRepository } from "../infra/db/SupabaseProfileRepository";
import { SupabasePostRepository } from "../infra/db/SupabasePostRepository";
import { SupabaseProjectRepository } from "../infra/db/SupabaseProjectRepository";
import { SupabaseCommunityRepository } from "../infra/db/SupabaseCommunityRepository";
import { SupabaseLaunchRepository } from "../infra/db/SupabaseLaunchRepository";
import { SupabaseAssetRepository } from "../infra/db/SupabaseAssetRepository";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

// Adapters
const synergyAdapter = OPENAI_API_KEY ? new OpenAIAdapter() : new GeminiAdapter(GEMINI_API_KEY);

// Services
export const synergyService = new SynergyService(synergyAdapter);
export const momentumService = new MomentumService();
export const platformIntelligenceService = new PlatformIntelligenceService();
export const networkGraphService = new NetworkGraphService();
export const startupRepository = new SupabaseStartupRepository();
export const jobRepository = new SupabaseJobRepository();
export const profileRepository = new SupabaseProfileRepository();
export const postRepository = new SupabasePostRepository();
export const projectRepository = new SupabaseProjectRepository();
export const communityRepository = new SupabaseCommunityRepository();
export const launchRepository = new SupabaseLaunchRepository();
export const assetRepository = new SupabaseAssetRepository();
