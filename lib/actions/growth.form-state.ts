export type GrowthFormState = {
  status: "idle" | "success" | "error";
  message: string;
  output?: string;
  assetId?: string;
};

export const initialGrowthFormState: GrowthFormState = {
  status: "idle",
  message: "",
};
