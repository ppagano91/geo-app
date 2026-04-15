import { type ProjectState } from "../types/geometry";

export function downloadProject(
  state: ProjectState,
  filename = "project.json",
) {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseProject(text: string): ProjectState | null {
  try {
    const data = JSON.parse(text) as ProjectState;
    const selectedIdValid =
      typeof data.selectedId === "string" ||
      data.selectedId === null ||
      typeof data.selectedId === "undefined";
    const layersValid =
      typeof data.layers === "undefined" || Array.isArray(data.layers);
    if (
      !data ||
      !Array.isArray(data.geometries) ||
      !selectedIdValid ||
      !layersValid
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}
