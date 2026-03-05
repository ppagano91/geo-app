import { type ProjectState } from "../types/project";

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
    if (
      !data ||
      typeof data.version !== "number" ||
      !Array.isArray(data.models) ||
      !Array.isArray(data.points) ||
      !Array.isArray(data.lines) ||
      !Array.isArray(data.volumes)
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}
