/** The steps of the AI pipeline, in order. Two of them check the work of the others. */
type Step = { name: string; mark?: "check" | "off" };

export const pipelineSteps: Step[] = [
  { name: "Research" },
  { name: "Hooks" },
  { name: "Topic" },
  { name: "Script" },
  { name: "Fact check", mark: "check" },
  { name: "Style" },
  { name: "Video" },
  { name: "Frame check", mark: "check" },
  { name: "Cover" },
  { name: "Approval", mark: "off" },
  { name: "Publish" },
  { name: "Replies" },
  { name: "Analytics" },
  { name: "Rules" },
];
