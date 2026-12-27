export const signSystems = [
  {
    id: "bisindo",
    label: "BISINDO",
    status: "active",
  },
] as const;

export type SignSystemId = (typeof signSystems)[number]["id"];
export type SignSystemStatus = (typeof signSystems)[number]["status"];

export interface SignSystemOption {
  readonly id: SignSystemId;
  readonly label: string;
}

export interface SignSystemPaths {
  readonly dataset: string;
  readonly classifier: string;
  readonly signs: string;
}

export const defaultSignSystem = "bisindo" satisfies SignSystemId;

export const selectableSignSystems: readonly SignSystemOption[] = signSystems
  .filter((system) => system.status === "active")
  .map(({ id, label }) => ({ id, label }));

export const shouldShowSignSystemPicker = selectableSignSystems.length > 1;

export function getSignSystemPaths(systemId: SignSystemId): SignSystemPaths {
  return {
    dataset: `ml/datasets/${systemId}`,
    classifier: `/models/${systemId}/classifier`,
    signs: `/signs/${systemId}`,
  };
}
